import type { Props } from "astro";
import IconMail from "@/assets/icons/IconMail.svg";
import IconGitHub from "@/assets/icons/IconGitHub.svg";
import IconLattes from "@/assets/icons/IconLattes.svg";
import IconLinkedin from "@/assets/icons/IconLinkedin.svg";
import IconOrcid from "@/assets/icons/IconOrcid.svg";
import IconBrandX from "@/assets/icons/IconBrandX.svg";
import IconWhatsapp from "@/assets/icons/IconWhatsapp.svg";
import IconFacebook from "@/assets/icons/IconFacebook.svg";
import IconTelegram from "@/assets/icons/IconTelegram.svg";
import IconPinterest from "@/assets/icons/IconPinterest.svg";

interface Social {
  name: string;
  href: string;
  icon: (_props: Props) => Element;
}

export const SOCIALS: Social[] = [
  {
    name: "GitHub",
    href: "https://github.com/clys-man",
    icon: IconGitHub,
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/clysman/",
    icon: IconLinkedin,
  },
  {
    name: "X",
    href: "https://x.com/clys_man",
    icon: IconBrandX,
  },
  {
    name: "Lattes",
    href: "http://lattes.cnpq.br/1294389031990707",
    icon: IconLattes,
  },
  {
    name: "ORCID",
    href: "https://orcid.org/0009-0002-4009-3638",
    icon: IconOrcid,
  },
  {
    name: "Mail",
    href: "mailto:contact@clysman.com",
    icon: IconMail,
  },
] as const;

export const SHARE_LINKS: Social[] = [
  {
    name: "WhatsApp",
    href: "https://wa.me/?text=",
    icon: IconWhatsapp,
  },
  {
    name: "Facebook",
    href: "https://www.facebook.com/sharer.php?u=",
    icon: IconFacebook,
  },
  {
    name: "X",
    href: "https://x.com/intent/post?url=",
    icon: IconBrandX,
  },
  {
    name: "Telegram",
    href: "https://t.me/share/url?url=",
    icon: IconTelegram,
  },
  {
    name: "Pinterest",
    href: "https://pinterest.com/pin/create/button/?url=",
    icon: IconPinterest,
  },
  {
    name: "Mail",
    href: "mailto:?body=",
    icon: IconMail,
  },
] as const;
