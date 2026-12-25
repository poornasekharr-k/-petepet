import Svg, { Ellipse, Path } from "react-native-svg";

interface DoodleProps {
  size?: number;
  width?: number;
  height?: number;
  color?: string;
}

export function HandDrawnArrow({
  width = 56,
  height = 38,
  color = "#202020",
}: DoodleProps) {
  return (
    <Svg width={width} height={height} viewBox="0 0 96 64" fill="none">
      <Path
        d="M8 14C24 10 46 18 62 34C70 42 76 47 84 49"
        stroke={color}
        strokeWidth={3.5}
        strokeLinecap="round"
      />
      <Path
        d="M72 37L86 49L71 57"
        stroke={color}
        strokeWidth={3.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function PawPrintDoodle({ size = 24, color = "#202020" }: DoodleProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" fill={color}>
      <Ellipse cx="14" cy="17" rx="4.2" ry="5.5" rotation={-14} origin="14, 17" />
      <Ellipse cx="24" cy="12" rx="4.2" ry="5.5" />
      <Ellipse cx="34" cy="17" rx="4.2" ry="5.5" rotation={14} origin="34, 17" />
      <Ellipse cx="9.5" cy="27" rx="3.6" ry="4.8" rotation={-24} origin="9.5, 27" />
      <Path d="M16 32.5C16 27.5 19.8 24 24 24C28.2 24 32 27.5 32 32.5C32 36.8 29.2 39 26.2 39C24.8 39 24.4 38.2 24 38.2C23.6 38.2 23.2 39 21.8 39C18.8 39 16 36.8 16 32.5Z" />
    </Svg>
  );
}

export function SparkleStarDoodle({ size = 28, color = "#FFFFFF" }: DoodleProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <Path
        d="M24 4L28.2 18.8L43 23L28.2 27.2L24 42L19.8 27.2L5 23L19.8 18.8L24 4Z"
        fill={color}
        stroke="#202020"
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function MotionLinesDoodle({ size = 34, color = "#202020" }: DoodleProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <Path
        d="M8 22L22 14M10 31L27 27M15 39L28 38"
        stroke={color}
        strokeWidth={3.2}
        strokeLinecap="round"
      />
    </Svg>
  );
}
