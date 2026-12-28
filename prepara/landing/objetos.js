// Objetos da pilha, no traço do Mico. Cada um tem o desenho e o contorno usado na física.
const T = '#0a1617',
  k = (w = 7, cor = T) => `stroke="${cor}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`,
  o = k();
const C = {
  ciano: '#00e5e0',
  sol: '#ffd166',
  ouro: '#f2b33d',
  pessego: '#ff9a76',
  coral: '#f47857',
  creme: '#ffeacb',
  nevoa: '#f6fdfc',
  agua: '#8fe3d3',
  folha: '#0f7d7a',
  mata: '#00474c',
};
export const objetos = {
  livro: {
    v: [150, 120],
    h: [
      [8, 28],
      [104, 6],
      [142, 22],
      [142, 92],
      [44, 116],
      [8, 98],
    ],
    s: `
    <path d="M10 30 102 8 142 24 46 48Z" fill="${C.coral}" ${o}/><path d="M46 48 142 24V84L46 110Z" fill="${C.pessego}" ${o}/><path d="M10 30 46 48V110L10 92Z" fill="${C.nevoa}" ${o}/><path d="M18 46 40 57M18 62 40 73M18 78 40 89" ${k(5)} fill="none"/><path d="M66 62 122 48" ${k(8)} fill="none"/>`,
  },
  frasco: {
    v: [120, 146],
    h: [
      [40, 6],
      [80, 6],
      [86, 46],
      [114, 118],
      [100, 140],
      [20, 140],
      [6, 118],
      [34, 46],
    ],
    s: `
    <path d="M44 12H76V52L110 120Q112 138 96 138H24Q8 138 10 120L44 52Z" fill="${C.nevoa}" ${o}/><path d="M30 84Q48 74 62 84T92 82L110 120Q112 138 96 138H24Q8 138 10 120Z" fill="${C.sol}" ${o}/><path d="M38 12H82" ${k(10)}/><circle cx="46" cy="112" r="7" fill="${C.nevoa}"/><circle cx="72" cy="104" r="5" fill="${C.nevoa}"/><circle cx="66" cy="122" r="4" fill="${C.nevoa}"/>`,
  },
  esquadro: {
    v: [150, 120],
    h: [
      [8, 112],
      [8, 8],
      [16, 6],
      [144, 108],
      [142, 114],
    ],
    s: `
    <path d="M10 10 142 112H10Z" fill="${C.sol}" ${o}/><path d="M34 58 74 90H34Z" fill="${C.mata}" ${o}/><path d="M26 112v-10M46 112v-10M66 112v-10M86 112v-10M106 112v-10" ${k(5)}/>`,
  },
  globo: {
    v: [120, 120],
    h: [
      [60, 6],
      [98, 22],
      [114, 60],
      [98, 98],
      [60, 114],
      [22, 98],
      [6, 60],
      [22, 22],
    ],
    s: `
    <circle cx="60" cy="60" r="51" fill="${C.agua}" ${o}/><path d="M24 34Q40 22 58 26 60 40 48 46 54 58 42 66 26 62 16 48Z" fill="${C.folha}"/><path d="M70 50Q88 38 104 46 108 66 96 84 82 92 74 78 64 66 70 50Z" fill="${C.folha}"/><path d="M40 86Q54 82 58 92 54 104 46 102Z" fill="${C.folha}"/><circle cx="60" cy="60" r="51" fill="none" ${o}/>`,
  },
  ima: {
    v: [120, 130],
    h: [
      [8, 124],
      [8, 56],
      [28, 16],
      [60, 6],
      [92, 16],
      [112, 56],
      [112, 124],
    ],
    s: `
    <path d="M12 122V58A48 48 0 0 1 108 58V122H76V60A16 16 0 0 0 44 60V122Z" fill="${C.pessego}" ${o}/><path d="M12 96H44V122H12ZM76 96H108V122H76Z" fill="${C.nevoa}" ${o}/>`,
  },
  lapis: {
    v: [190, 56],
    h: [
      [4, 28],
      [40, 6],
      [184, 8],
      [186, 48],
      [40, 50],
    ],
    s: `
    <path d="M42 8H150V48H42L6 28Z" fill="${C.creme}" ${o}/><path d="M42 8H150V48H42L52 28Z" fill="${C.nevoa}" ${o}/><path d="M50 28H150" ${k(5)}/><path d="M150 8H172Q184 10 184 28T172 48H150Z" fill="${C.pessego}" ${o}/><path d="M6 28 22 18V38Z" fill="${T}" ${o}/>`,
  },
  calculadora: {
    v: [104, 136],
    h: [
      [10, 6],
      [94, 6],
      [98, 128],
      [92, 132],
      [12, 132],
      [6, 128],
    ],
    s: `
    <path d="M12 10 92 8 96 128 10 130Z" fill="${C.folha}" ${o}/><path d="M24 24 82 23 83 48 24 49Z" fill="${C.agua}" ${k(6)}/><g fill="${C.nevoa}"><circle cx="31" cy="70" r="8"/><circle cx="54" cy="70" r="8"/><circle cx="31" cy="92" r="8"/><circle cx="54" cy="92" r="8"/><circle cx="31" cy="114" r="8"/><circle cx="54" cy="114" r="8"/></g><circle cx="78" cy="70" r="8" fill="${C.pessego}"/><path d="M78 92V114" stroke="${C.sol}" stroke-width="16" stroke-linecap="round"/>`,
  },
  coluna: {
    v: [110, 150],
    h: [
      [6, 8],
      [104, 8],
      [104, 30],
      [92, 44],
      [92, 122],
      [104, 144],
      [6, 144],
      [18, 122],
      [18, 44],
      [6, 30],
    ],
    s: `
    <path d="M24 34H86V126H24Z" fill="${C.nevoa}" ${o}/><path d="M40 44V120M55 44V120M70 44V120" ${k(5)}/><path d="M8 10H102V28Q96 40 84 36H26Q14 40 8 28Z" fill="${C.creme}" ${o}/><path d="M10 142 20 124H90L100 142Z" fill="${C.creme}" ${o}/>`,
  },
  planeta: {
    v: [168, 120],
    h: [
      [8, 84],
      [34, 30],
      [70, 8],
      [112, 12],
      [158, 30],
      [136, 84],
      [98, 112],
      [56, 108],
    ],
    s: `
    <circle cx="84" cy="60" r="46" fill="${C.pessego}" ${o}/><path d="M44 46Q76 60 126 40M42 70Q80 88 126 70" ${k(9, C.coral)} fill="none"/><circle cx="84" cy="60" r="46" fill="none" ${o}/><path d="M42 58C8 72 2 90 18 94 46 100 140 66 156 40 164 24 144 20 122 28" fill="none" stroke="${T}" stroke-width="18" stroke-linecap="round"/><path d="M42 58C8 72 2 90 18 94 46 100 140 66 156 40 164 24 144 20 122 28" fill="none" stroke="${C.sol}" stroke-width="7" stroke-linecap="round"/>`,
  },
  folha: {
    v: [150, 110],
    h: [
      [6, 100],
      [20, 44],
      [66, 10],
      [142, 10],
      [136, 62],
      [92, 98],
      [40, 96],
    ],
    s: `
    <path d="M30 86C14 30 74 6 140 12 142 72 88 110 30 86Z" fill="${C.agua}" ${o}/><path d="M8 102C40 74 74 50 116 32M56 68 54 42M80 52 80 28M70 60 96 68" ${k(6)} fill="none"/>`,
  },
  lampada: {
    v: [110, 146],
    h: [
      [55, 6],
      [92, 22],
      [104, 60],
      [78, 104],
      [74, 138],
      [36, 138],
      [32, 104],
      [6, 60],
      [18, 22],
    ],
    s: `
    <path d="M55 10C24 10 8 32 8 58 8 82 30 88 34 108H76C80 88 102 82 102 58 102 32 86 10 55 10Z" fill="${C.sol}" ${o}/><path d="M44 104 36 66 48 74 55 62 62 74 74 66 66 104" fill="none" ${k(6)}/><path d="M34 108H76L72 136H38Z" fill="${C.nevoa}" ${o}/><path d="M38 122H72" ${k(6)}/>`,
  },
  cronometro: {
    v: [120, 146],
    h: [
      [44, 4],
      [78, 4],
      [102, 38],
      [114, 82],
      [98, 122],
      [60, 140],
      [22, 122],
      [6, 82],
      [18, 38],
    ],
    s: `
    <path d="M46 8H74V26H46Z" fill="${C.creme}" ${o}/><path d="M96 34 106 44" ${k(14)}/><circle cx="60" cy="84" r="52" fill="${C.folha}" ${o}/><circle cx="60" cy="84" r="36" fill="${C.nevoa}" ${k(6)}/><path d="M60 84V62M60 84 76 94" ${o} fill="none"/>`,
  },
};
export const svgDe = (n) => {
  const { v, s } = objetos[n];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 ${v[0] + 8} ${v[1] + 8}" width="${(v[0] + 8) * 3}" height="${(v[1] + 8) * 3}">${s}</svg>`;
};
