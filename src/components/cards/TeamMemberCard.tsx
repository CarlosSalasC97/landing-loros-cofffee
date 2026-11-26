import Image from "next/image";
import type { TeamMember } from "@/types";

interface TeamMemberCardProps {
  member: TeamMember;
}

export function TeamMemberCard({ member }: TeamMemberCardProps) {
  return (
    <article className="flex flex-col gap-3.5 rounded-card border border-orange/35 bg-black/55 p-4 text-center">
      <div className="relative aspect-square overflow-hidden rounded-photo">
        <Image
          src={member.photo.src}
          alt={member.photo.alt}
          fill
          sizes="(max-width: 600px) 80vw, 250px"
          className="object-cover"
        />
      </div>
      <div>
        <h3 className="font-text text-[17px] font-bold text-cream">{member.name}</h3>
        <p className="text-sm text-orange">{member.role}</p>
      </div>
    </article>
  );
}
