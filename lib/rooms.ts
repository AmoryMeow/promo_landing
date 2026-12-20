type Room = {
  id: string;
  name: string;
  lamp: string;
  alt: string;
};

export const rooms = [
  {
    id: "bedroom",
    name: "Bedroom",
    lamp: "Lumen in Terracotta",
    alt: "Terracotta Lumen glowing on an oak bedside table next to a bed with blue pillows",
  },
  {
    id: "living",
    name: "Living room",
    lamp: "Lumen in Steel Blue",
    alt: "Steel blue Lumen glowing on a walnut sideboard next to books, a potted flower and a poster",
  },
  {
    id: "shelf",
    name: "Bookshelf",
    lamp: "Lumen Go in Sage",
    alt: "Sage Lumen Go glowing on a shelf between a framed photo, a potted flower and a wooden bowl",
  },
] as const satisfies readonly Room[];

export type RoomId = (typeof rooms)[number]["id"];
