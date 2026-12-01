export const lightColors = {
  primary: "#A16207",
  primaryDark: "#713F12",
  primarySoft: "#FEF3C7",
  background: "#FFFCF5",
  surface: "#FFFFFF",
  text: "#17211B",
  secondaryText: "#66736B",
  muted: "#98A29C",
  border: "#E7EBE8",
  danger: "#DC2626",
  dangerSoft: "#FEE2E2",
  warning: "#D97706",
  warningSoft: "#FEF3C7",
  blue: "#2563EB",
  blueSoft: "#DBEAFE",
  purple: "#7C3AED",
  purpleSoft: "#EDE9FE",
  heroBackground: "#713F12",
  heroDecoration: "#8B5E16",
  cardShadow: "#15221A",
};

export const darkColors = {
  primary: "#A16207",
  primaryDark: "#FDE68A",
  primarySoft: "#49350E",
  background: "#11130F",
  surface: "#1C1F19",
  text: "#F7F5EF",
  secondaryText: "#B7B8AE",
  muted: "#85877E",
  border: "#34372F",
  danger: "#F87171",
  dangerSoft: "#442421",
  warning: "#FBBF24",
  warningSoft: "#3A2D12",
  blue: "#60A5FA",
  blueSoft: "#1E3A5F",
  purple: "#C4B5FD",
  purpleSoft: "#382F51",
  heroBackground: "#29220F",
  heroDecoration: "#493A18",
  cardShadow: "#000000",
};

export const colors = lightColors;

export const spacing = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 22,
  xl: 30,
};

export function brl(value) {
  return Number(value || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}
