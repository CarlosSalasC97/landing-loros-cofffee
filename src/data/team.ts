import type { TeamMember } from "@/types";

export const teamMembers: TeamMember[] = [
  {
    id: "member-1",
    name: "[Nombre]",
    role: "Fundador y barista",
    photo: { src: "/images/team/member-1.jpg", alt: "Foto del fundador de Loro's Coffee" },
  },
  {
    id: "member-2",
    name: "[Nombre]",
    role: "Maestro tostador",
    photo: { src: "/images/team/member-2.jpg", alt: "Foto del maestro tostador" },
  },
  {
    id: "member-3",
    name: "[Nombre]",
    role: "Repostería",
    photo: { src: "/images/team/member-3.jpg", alt: "Foto de la encargada de repostería" },
  },
  {
    id: "member-4",
    name: "[Nombre]",
    role: "Barista",
    photo: { src: "/images/team/member-4.jpg", alt: "Foto de un barista del equipo" },
  },
];
