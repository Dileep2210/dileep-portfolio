/**
 * Whitelisted icon registry. The CMS stores an icon *key*; it can never inject markup or load
 * arbitrary SVG. Brand/tech marks come from a small generated file (scripts/gen-brand-icons.mjs)
 * instead of whole icon packs; UI icons come from lucide. Unknown keys fall back to a neutral icon.
 */
import { createElement, type ComponentType, type ReactNode } from "react";
import {
  Bot,
  Building2,
  Cable,
  Code2,
  FileSearch,
  Gauge,
  Globe,
  Layers,
  LayoutDashboard,
  LayoutTemplate,
  Mail,
  MessageSquareText,
  Paintbrush,
  Plug,
  Rocket,
  Server,
  ShoppingCart,
  Sparkles,
  Workflow,
} from "lucide-react";
import { BRAND_ICONS, type IconNode } from "./brandIconData";

export type IconProps = { size?: number; className?: string; "aria-hidden"?: boolean; strokeWidth?: number };
export type IconComponent = ComponentType<IconProps>;

function renderNode(node: IconNode, key?: number): ReactNode {
  const { tag, attr, child } = node;
  return createElement(tag, { key, ...attr }, child?.map((c, i) => renderNode(c, i)));
}

function brand(name: string): IconComponent {
  const data = BRAND_ICONS[name];
  function BrandIcon({ size = 18, className, "aria-hidden": hidden = true }: IconProps) {
    return (
      <svg
        {...data.attr}
        width={size}
        height={size}
        className={className}
        aria-hidden={hidden}
        stroke={data.attr.stroke ?? "currentColor"}
        fill={data.attr.fill ?? "currentColor"}
        strokeWidth={data.attr.strokeWidth ?? "0"}
      >
        {data.child?.map((c, i) => renderNode(c, i))}
      </svg>
    );
  }
  BrandIcon.displayName = name;
  return BrandIcon;
}

const brandEntries = Object.fromEntries(Object.keys(BRAND_ICONS).map((k) => [k, brand(k)]));

export const ICONS: Record<string, IconComponent> = {
  ...brandEntries,
  // services / UI
  LayoutTemplate, Building2, ShoppingCart, Layers, LayoutDashboard, Server, Bot, MessageSquareText, FileSearch,
  Plug, Workflow, Cable, Paintbrush, Gauge, Rocket, Code2, Sparkles, Globe, Mail,
  // short aliases used by homepage data and social links
  code: Code2, bot: Bot, rocket: Rocket, sparkles: Sparkles, github: brandEntries.FaGithub, linkedin: brandEntries.FaLinkedin,
  mail: Mail, instagram: brandEntries.SiInstagram, x: brandEntries.SiX, twitter: brandEntries.SiX, youtube: brandEntries.SiYoutube, globe: Globe,
};

export const ICON_KEYS = Object.keys(ICONS).sort((a, b) => a.localeCompare(b));

export function iconFor(key: string | undefined | null, fallback: IconComponent = Sparkles): IconComponent {
  return (key && ICONS[key]) || fallback;
}

export const GithubIcon = brandEntries.FaGithub;
export const LinkedinIcon = brandEntries.FaLinkedin;
export const XIcon = brandEntries.SiX;
