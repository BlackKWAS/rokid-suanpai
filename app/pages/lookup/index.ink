<script def>
{"navigationBarTitleText":"算牌"}
</script>
<script setup>
import { parseBottom, parsePosition, cardAt } from '../../stack-lookup.js';

export default {
  data: { bottom: -1, title: '轻点报底牌', hint: '例如：底牌方块九' },

  onKeyUp(event) {
    if (event.code !== 'Enter' && event.code !== 'GlobalHook') return;
    event.preventDefault();
    this.listen();
  },

  listen() {
    if (this.active) return;
    let recognition;
    try {
      recognition = new SpeechRecognition();
      recognition.lang = 'zh-CN';
      recognition.continuous = false;
      recognition.interimResults = false;
      this.active = recognition;
      let answered = false;
      recognition.onresult = event => {
        if (this.active !== recognition || answered) return;
        const result = event.results?.[event.resultIndex || 0];
        if (!result || result.isFinal === false) return;
        answered = true;
        this.processWords(result[0]?.transcript || '');
        this.endListening();
      };
      recognition.onerror = event => {
        if (this.active !== recognition) return;
        answered = true;
        this.endListening();
        this.setData({ title: event.error === 'not-allowed' ? '请允许麦克风' : '没听清', hint: '轻点镜腿重试' });
      };
      recognition.onend = () => {
        if (this.active !== recognition) return;
        clearTimeout(this.timer);
        this.active = null;
        if (!answered) this.setData({ title: '没听清', hint: '轻点镜腿重试' });
      };
      this.setData({ title: '正在听…', hint: this.data.bottom < 0 ? '请说底牌的花色和点数' : '请报数字，或说新的底牌' });
      this.timer = setTimeout(() => {
        if (this.active !== recognition) return;
        this.endListening();
        if (!answered) this.setData({ title: '没听清', hint: '轻点镜腿重试' });
      }, 12000);
      recognition.start();
    } catch (error) {
      this.endListening();
      this.setData({ title: '语音未启动', hint: '检查麦克风后轻点重试' });
    }
  },

  processWords(words) {
    const bottom = parseBottom(words);
    if (bottom >= 0) {
      this.setData({ bottom, title: '底牌 ' + cardAt(bottom, 52), hint: '轻点报 1 到 52' });
      return;
    }
    if (this.data.bottom < 0) {
      this.setData({ title: '先说底牌', hint: '轻点后说「方块九」' });
      return;
    }
    const position = parsePosition(words);
    if (position === null) {
      this.setData({ title: '请报 1 到 52', hint: '轻点后重说' });
      return;
    }
    this.setData({ title: cardAt(this.data.bottom, position), hint: '第 ' + position + ' 张 · 轻点再报' });
  },

  endListening() {
    clearTimeout(this.timer);
    const recognition = this.active;
    this.active = null;
    try { recognition?.abort(); } catch (_) {}
  },

  onHide() { this.endListening(); },
  onShow() {
    if (this.data.bottom >= 0) this.setData({ title: '底牌 ' + cardAt(this.data.bottom, 52), hint: '轻点报 1 到 52' });
    else this.setData({ title: '轻点报底牌', hint: '例如：底牌方块九' });
  },
  onUnload() { this.endListening(); }
};
</script>
<page>
  <button class="listen" bindtap="listen">
    <text class="answer">{{ title }}</text>
    <text class="hint">{{ hint }}</text>
  </button>
</page>
<style>
.listen { width: 100%; min-height: 135px; padding: 0 6px; display: flex; flex-direction: column; align-items: center; justify-content: center; color: #e3ffe8; background-color: transparent; border: 0; }
.answer { font-size: 41px; line-height: 56px; font-weight: bold; color: #e3ffe8; }
.hint { font-size: 21px; line-height: 30px; color: #e3ffe8; }
</style>
