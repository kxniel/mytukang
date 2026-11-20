// Places for matching (spec .kiro/specs/find-tukang/). Kecamatan level only:
// a tukang's location is the centre of their domicile kecamatan (from the KTP
// in the real product), never a home address. Coordinates are approximate
// demo centres. district: kecamatan name (proper noun, shown as is);
// city: i18n key `city.<city>` (kabupaten/kota = domicile for the leaderboard);
// plate: vehicle plate code of the region (product.md "Plate-code geography").
export const PLACES = {
  // Kota Bandung (plate D), core cluster Babakan Ciparay + neighbours
  babakan_ciparay: { district: "Babakan Ciparay", city: "kota_bandung", plate: "D", lat: -6.9406, lng: 107.5776 },
  bojongloa_kaler: { district: "Bojongloa Kaler", city: "kota_bandung", plate: "D", lat: -6.9300, lng: 107.5900 },
  bandung_kulon: { district: "Bandung Kulon", city: "kota_bandung", plate: "D", lat: -6.9250, lng: 107.5700 },
  astanaanyar: { district: "Astanaanyar", city: "kota_bandung", plate: "D", lat: -6.9300, lng: 107.6030 },
  // Kabupaten Bandung (plate D)
  margahayu: { district: "Margahayu", city: "kab_bandung", plate: "D", lat: -6.9670, lng: 107.5760 },
  dayeuhkolot: { district: "Dayeuhkolot", city: "kab_bandung", plate: "D", lat: -6.9870, lng: 107.6250 },
  // City centres of the first Jabodetabek seeds (plate B; Bogor plate F)
  bekasi: { city: "bekasi", plate: "B", lat: -6.2383, lng: 106.9756 },
  depok: { city: "depok", plate: "B", lat: -6.4025, lng: 106.7942 },
  east_jakarta: { city: "east_jakarta", plate: "B", lat: -6.2250, lng: 106.9004 },
  west_jakarta: { city: "west_jakarta", plate: "B", lat: -6.1683, lng: 106.7589 },
  south_jakarta: { city: "south_jakarta", plate: "B", lat: -6.2615, lng: 106.8106 },
  tangerang: { city: "tangerang", plate: "B", lat: -6.1783, lng: 106.6319 },
  south_tangerang: { city: "south_tangerang", plate: "B", lat: -6.2886, lng: 106.7179 },
  bogor: { city: "bogor", plate: "F", lat: -6.5950, lng: 106.8166 },
};

export const placeById = (id) => PLACES[id] || null;
