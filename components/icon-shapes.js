// Geometry of the FINAL icon files in assets/icons/ (design.md "Variant usage
// rules"), drawn inline so their fills follow the palette tokens (spec
// design-audit R5). One entry per shape: [tag, attributes except the fill, slot].
// base = the light ./ and dark dark/ files (one geometry, two fills: slot 1 =
// --ic-1, slot 2 = --ic-2); halloween = halloween/ (slot 1 = the palette's light
// tint, 2 = pumpkin, 3 = candle yellow). The files stay the source:
// tests/design-audit.test.mjs re-reads every file and checks this table.
export const BASE = {
  "batu": [["path","d=\"M2,7H11V11H2Z M13,7H22V11H13Z M2,13H6V17H2Z M8,13H16V17H8Z M18,13H22V17H18Z M2,19H11V22H2Z M13,19H22V22H13Z\"",1],["polygon","points=\"12,2 15,3.8 22,4.5 22,6 2,6 2,4.5 9,3.8\"",2]],
  "cat": [["path","d=\"M2,3H20V11H2Z M5,5.5H17V7H5Z\"",1],["path","d=\"M19,3H22V13.5H13.5V16H14.5V22H9.5V16H10.5V10.5H19Z\"",2]],
  "kayu": [["polygon","points=\"7,7 22,7 22,11 20.5,13.4 19,12.2 17.5,14.6 16,13.4 14.5,15.8 13,14.6 11.5,17.0 10,15.8 8.5,18.2 7,17.0\"",1],["path","d=\"M2,11L4,5L9,7V19H2Z M4,11H7V16H4Z\"",2]],
  "keramik": [["path","d=\"M2,5H20V22H2Z M10,7H12V12H18V14H12V20H10V14H4V12H10Z\"",1],["polygon","points=\"12.5,2 22,2 22,11.5 12.5,11.5\"",2]],
  "plafon": [["path","d=\"M3,21L21,21L21,15.5L14,11.5L10,11.5L3,15.5Z\"",1],["path","d=\"M9.5,4.5A2.5,2.5 0 0 1 14.5,4.5V12H9.5Z\"",2]],
  "serabutan": [["path","d=\"M10,8H14V22H10Z\"",1],["path","d=\"M6,5L9,2H10V6H14V2H15L18,5V10.5H6Z\"",2]],
  "beranda": [["path","d=\"M4,10H20V22H14V16H10V22H4Z\"",1],["polygon","points=\"12,2 15.5,7 22,10 22,13 2,13 2,10 8.5,7\"",2]],
  "cari-tukang": [["path","d=\"M10,2A8,8 0 1 0 10,18A8,8 0 1 0 10,2Z M10,5.5A4.5,4.5 0 1 1 10,14.5A4.5,4.5 0 1 1 10,5.5Z\"",1],["polygon","points=\"8.25,15.5 11.75,15.5 11.75,24 10,26 8.25,24\" transform=\"rotate(-45 10 10)\"",2]],
  "permintaan": [["path","d=\"M12,4C8,4 5.5,7 5.5,11V16L3,18V19.5H21V18L18.5,16V11C18.5,7 16,4 12,4Z\"",1],["polygon","points=\"12,2 14.5,4.5 15.5,6.5 8.5,6.5 9.5,4.5\"",2],["polygon","points=\"8.5,19.5 15.5,19.5 14,22 10,22\"",2]],
  "pesanan": [["path","d=\"M4,4H20V22H4Z M7.5,14L9.2,12.3L11.2,14.3L15.3,10.2L17,11.9L11.2,17.7Z\"",1],["polygon","points=\"7,6.5 9,2 15,2 17,6.5\"",2]],
  "chat": [["path","d=\"M2,8H22V19H10L6,22V19H2Z M7,14H17V16H7Z\"",1],["polygon","points=\"12,2 15.5,7 22,10 22,13 2,13 2,10 8.5,7\"",2]],
};

export const HALLOWEEN_SHAPES = {
  "batu": [["path","d=\"M2,7H11V11H2Z M13,7H22V11H13Z M2,13H6V17H2Z M8,13H16V17H8Z M18,13H22V17H18Z M2,19H11V22H2Z M13,19H22V22H13Z\"",1],["polygon","points=\"12,2 15,3.8 22,4.5 22,6 2,6 2,4.5 9,3.8\"",2],["polygon","points=\"12,2.7 13.6,3.9 10.4,3.9\"",3]],
  "cat": [["path","d=\"M2,3H20V11H2Z M5,5.5H17V7H5Z\"",1],["path","d=\"M19,3H22V13.5H13.5V16H14.5V22H9.5V16H10.5V10.5H19Z\"",2],["polygon","points=\"19.4,4.3 21.8,4.3 19.4,8.5\"",3]],
  "kayu": [["polygon","points=\"7,7 22,7 22,11 20.5,13.4 19,12.2 17.5,14.6 16,13.4 14.5,15.8 13,14.6 11.5,17.0 10,15.8 8.5,18.2 7,17.0\"",1],["path","d=\"M2,11L4,5L9,7V19H2Z M4,11H7V16H4Z\"",2],["polygon","points=\"4.3,6 7.9,7.4 3.7,9.7\"",3]],
  "keramik": [["path","d=\"M2,5H20V22H2Z M10,7H12V12H18V14H12V20H10V14H4V12H10Z\"",1],["polygon","points=\"12.5,2 22,2 22,11.5 12.5,11.5\"",2],["polygon","points=\"12.9,2.4 18.2,2.4 12.9,7.7\"",3]],
  "plafon": [["path","d=\"M3,21L21,21L21,15.5L14,11.5L10,11.5L3,15.5Z\"",1],["path","d=\"M9.5,4.5A2.5,2.5 0 0 1 14.5,4.5V12H9.5Z\"",2],["polygon","points=\"10.6,4.2 12.6,3 10.6,7\"",3]],
  "serabutan": [["path","d=\"M10,8H14V22H10Z\"",1],["path","d=\"M6,5L9,2H10V6H14V2H15L18,5V10.5H6Z\"",2],["polygon","points=\"6.7,5.6 9.7,5.6 6.7,8.9\"",3]],
  "beranda": [["path","d=\"M4,10H20V22H14V16H10V22H4Z\"",1],["polygon","points=\"12,2 15.5,7 22,10 22,13 2,13 2,10 8.5,7\"",2],["polygon","points=\"12,3.3 14.1,6.3 9.9,6.3\"",3]],
  "cari-tukang": [["path","d=\"M10,2A8,8 0 1 0 10,18A8,8 0 1 0 10,2Z M10,5.5A4.5,4.5 0 1 1 10,14.5A4.5,4.5 0 1 1 10,5.5Z\"",1],["polygon","points=\"8.25,15.5 11.75,15.5 11.75,24 10,26 8.25,24\" transform=\"rotate(-45 10 10)\"",2],["polygon","points=\"8.8,17.6 11.5,17.6 8.8,21.5\" transform=\"rotate(-45 10 10)\"",3]],
  "permintaan": [["path","d=\"M12,4C8,4 5.5,7 5.5,11V16L3,18V19.5H21V18L18.5,16V11C18.5,7 16,4 12,4Z\"",1],["polygon","points=\"12,2 14.5,4.5 15.5,6.5 8.5,6.5 9.5,4.5\"",2],["polygon","points=\"8.5,19.5 15.5,19.5 14,22 10,22\"",2],["polygon","points=\"12,2.9 13.8,5.2 10.3,5.2\"",3]],
  "pesanan": [["path","d=\"M4,4H20V22H4Z M7.5,14L9.2,12.3L11.2,14.3L15.3,10.2L17,11.9L11.2,17.7Z\"",1],["polygon","points=\"7,6.5 9,2 15,2 17,6.5\"",2],["polygon","points=\"9.6,3.2 13.3,3.2 9.6,6.2\"",3]],
  "chat": [["path","d=\"M2,8H22V19H10L6,22V19H2Z M7,14H17V16H7Z\"",1],["polygon","points=\"12,2 15.5,7 22,10 22,13 2,13 2,10 8.5,7\"",2],["polygon","points=\"12,3.3 14.1,6.3 9.9,6.3\"",3]],
};
