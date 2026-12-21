import {
  Activity,
  BarChart3,
  ClipboardList,
  Droplets,
  House,
  Layers3,
  Ruler,
  UserRound,
  Utensils,
  type LucideIcon,
} from "lucide-react";

export type NavigationItem = {
  href: string;
  title: string;
  description: string;
  icon: LucideIcon;
  isAvailable?: boolean;
};

export const moduleNavigation: NavigationItem[] = [
  {
    href: "/alimentacion",
    title: "Alimentación",
    description: "Comidas y alimentos, a tu ritmo.",
    icon: Utensils,
  },
  {
    href: "/plan",
    title: "Mi plan",
    description: "Un espacio para tus preferencias y objetivos.",
    icon: ClipboardList,
    isAvailable: true,
  },
  {
    href: "/actividad",
    title: "Actividad",
    description: "Movimiento y actividades que disfrutás.",
    icon: Activity,
  },
  {
    href: "/agua",
    title: "Agua",
    description: "Un registro dedicado al agua pura.",
    icon: Droplets,
  },
  {
    href: "/mediciones",
    title: "Mediciones",
    description: "Tus mediciones, con contexto y privacidad.",
    icon: Ruler,
  },
  {
    href: "/estadisticas",
    title: "Estadísticas",
    description: "Una mirada descriptiva de tu recorrido.",
    icon: BarChart3,
  },
  {
    href: "/perfil",
    title: "Perfil",
    description: "Preferencias y datos de tu cuenta.",
    icon: UserRound,
  },
];

export const primaryNavigation: NavigationItem[] = [
  {
    href: "/",
    title: "Inicio",
    description: "Tu espacio personal.",
    icon: House,
  },
  ...moduleNavigation,
];

export const mobileNavigation: NavigationItem[] = [
  primaryNavigation[0],
  moduleNavigation[0],
  moduleNavigation[3],
  moduleNavigation[2],
  {
    href: "/secciones",
    title: "Más",
    description: "Todas las secciones.",
    icon: Layers3,
  },
];
