export type Partner = {
  name: string;
  logo: string;
  tag: 0 | 1 | 2 | 3;
};

export const partners: Partner[] = [
  { name: "Asteria", logo: "/partners/asteria.png", tag: 3 },
  { name: "Brightline", logo: "/partners/brightline.png", tag: 3 },
  { name: "Cobalt", logo: "/partners/cobalt.png", tag: 3 },
  { name: "Northstar", logo: "/partners/northstar.png", tag: 3 },
  { name: "Oakwell", logo: "/partners/oakwell.png", tag: 3 },
  { name: "Axiom", logo: "/partners/axiom.png", tag: 0 },
  { name: "BluePeak", logo: "/partners/bluepeak.png", tag: 0 },
  { name: "Crestline", logo: "/partners/crestline.png", tag: 0 },
  { name: "Elevate", logo: "/partners/elevate.png", tag: 0 },
  { name: "Harbor", logo: "/partners/harbor.png", tag: 0 },
  { name: "Lumina", logo: "/partners/lumina.png", tag: 0 },
  { name: "Vertex", logo: "/partners/vertex.png", tag: 0 },
  { name: "Arcwell", logo: "/partners/arcwell.png", tag: 1 },
  { name: "Cloudline", logo: "/partners/cloudline.png", tag: 1 },
  { name: "Datacore", logo: "/partners/datacore.png", tag: 1 },
  { name: "Helix", logo: "/partners/helix.png", tag: 1 },
  { name: "Nexora", logo: "/partners/nexora.png", tag: 1 },
  { name: "Orbits", logo: "/partners/orbits.png", tag: 1 },
  { name: "Quantum", logo: "/partners/quantum.png", tag: 1 },
  { name: "Solstice", logo: "/partners/solstice.png", tag: 2 },
];
