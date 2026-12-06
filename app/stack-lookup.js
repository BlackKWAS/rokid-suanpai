// Standard Mnemonica order from the top of the deck to the bottom.
const stack = [
  '4C', '2H', '7D', '3C', '4H', '6D', 'AS', '5H', '9S', '2S', 'QH', '3D', 'QC',
  '8H', '6S', '5S', '9H', 'KC', '2D', 'JH', '3S', '8S', '6H', '10C', '5D', 'KD',
  '2C', '3H', '8D', '5C', 'KS', 'JD', '8C', '10S', 'KH', 'JC', '7S', '10H', 'AD',
  '4S', '7H', '4D', 'AC', '9C', 'JS', 'QD', '7C', 'QS', '10D', '6C', 'AH', '9D',
];

const suits = { C: '梅花', D: '方块', H: '红桃', S: '黑桃' };
const suitWords = [
  ['C', /^(?:梅花|草花|三叶草|♣|C)/],
  ['D', /^(?:方块|方片|方砖|钻石|♦|D)/],
  ['H', /^(?:红桃|红心|红芯|♥|H)/],
  ['S', /^(?:黑桃|黑心|♠|S)/],
];
const faceRanks = {
  A: 'A', ACE: 'A', 尖: 'A', 尖儿: 'A', 尖子: 'A', 艾斯: 'A',
  J: 'J', JACK: 'J', 杰克: 'J', 勾: 'J', 钩: 'J', 丁: 'J',
  Q: 'Q', QUEEN: 'Q', 皇后: 'Q', 女王: 'Q', 圈: 'Q', 皮蛋: 'Q',
  K: 'K', KING: 'K', 老K: 'K', 国王: 'K', 凯: 'K',
};

function cleanInput(input) {
  if (typeof input !== 'string' && typeof input !== 'number') return '';
  return String(input).replace(/[！-～]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .trim().replace(/[。.!?,，、]+$/, '').trim().toUpperCase();
}

function numberValue(token) {
  if (/^\d{1,2}$/.test(token)) return Number(token);
  const digits = '零一二三四五六七八九';
  const value = token.replace(/两/g, '二').replace(/幺/g, '一');
  if (value.length === 1 && digits.includes(value)) return digits.indexOf(value);
  const match = /^([一二三四五六七八九]?)十([一二三四五六七八九]?)$/.exec(value);
  if (!match) return null;
  return (match[1] ? digits.indexOf(match[1]) : 1) * 10 + (match[2] ? digits.indexOf(match[2]) : 0);
}

function rankValue(token) {
  if (faceRanks[token]) return faceRanks[token];
  const value = numberValue(token);
  if (value === null || value < 1 || value > 13) return '';
  return ({ 1: 'A', 11: 'J', 12: 'Q', 13: 'K' })[value] || String(value);
}

export function parseBottom(input) {
  const text = cleanInput(input).replace(/\s*\ufe0f/g, '')
    .replace(/^(?:请)?(?:把|将)?(?:设置|重设|更换|修改)?(?:我的|当前的?|现在的?)?(?:底牌|最底下的牌|最下面一张牌)\s*(?:设置为|设置成|改为|改成|换成|是|为)?\s*[:,，]?\s*/, '');
  const code = /^(10|[2-9AJQK])\s*([CDHS])$/.exec(text);
  if (code) return stack.indexOf(code[1] + code[2]);
  for (const [suit, prefix] of suitWords) {
    const match = prefix.exec(text);
    if (match) return stack.indexOf(rankValue(text.slice(match[0].length).trim()) + suit);
  }
  return -1;
}

export function parsePosition(input) {
  const text = cleanInput(input);
  const match = /^(?:请问|请|帮我)?\s*(?:从牌顶(?:开始)?(?:往下)?数[,，]?)?\s*(?:查一下|查询|查|看一下|看看|我想看|我想知道|我选|我报|报数|数字(?:是|为)?|位置(?:是|为)?)?\s*[:,，]?\s*第?\s*([0-9零一幺二两三四五六七八九十]+)\s*(?:(?:张|位|号)(?:牌)?)?(?:(?:是|会是)?(?:什么牌|哪张牌|哪一张牌))?$/.exec(text);
  if (!match) return null;
  const value = numberValue(match[1]);
  return value >= 1 && value <= stack.length ? value : null;
}

export function cardAt(bottomIndex, position) {
  if (!Number.isInteger(bottomIndex) || bottomIndex < 0 || bottomIndex >= stack.length ||
      !Number.isInteger(position) || position < 1 || position > stack.length) return '';
  const code = stack[(bottomIndex + position) % stack.length];
  return suits[code.slice(-1)] + code.slice(0, -1);
}
