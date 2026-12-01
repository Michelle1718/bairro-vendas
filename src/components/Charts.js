import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Svg, { Circle, G, Line, Rect, Text as SvgText } from "react-native-svg";
import { brl } from "../theme";
import { useTheme } from "../context/ThemeContext";

export function Kpi({ label, value, icon, accent, style }) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const iconColor = accent || colors.primary;
  return (
    <View style={[styles.kpi, style]}>
      <View style={[styles.kpiIcon, { backgroundColor: `${iconColor}18` }]}>
        <Ionicons name={icon} size={20} color={iconColor} />
      </View>
      <Text numberOfLines={1} adjustsFontSizeToFit style={styles.kpiValue}>
        {value}
      </Text>
      <Text numberOfLines={1} style={styles.kpiLabel}>
        {label}
      </Text>
    </View>
  );
}

export function BarChart({ data }) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const width = 330;
  const height = 190;
  const left = 38;
  const right = 12;
  const top = 12;
  const bottom = 34;
  const chartWidth = width - left - right;
  const chartHeight = height - top - bottom;
  const max = Math.max(...data.map((item) => item.value), 1);
  const step = chartWidth / Math.max(data.length, 1);
  const barWidth = Math.min(22, step * 0.56);
  const ticks = [0, 0.5, 1];

  return (
    <View style={styles.chartWrap}>
      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        {ticks.map((ratio) => {
          const y = top + chartHeight * (1 - ratio);
          return (
            <G key={ratio}>
              <Line
                x1={left}
                y1={y}
                x2={width - right}
                y2={y}
                stroke={colors.border}
                strokeDasharray="4 5"
              />
              <SvgText x={left - 7} y={y + 4} fontSize="10" fill={colors.muted} textAnchor="end">
                {brl(max * ratio).replace(",00", "")}
              </SvgText>
            </G>
          );
        })}
        {data.map((item, index) => {
          const barHeight = (item.value / max) * chartHeight;
          const x = left + index * step + (step - barWidth) / 2;
          const y = top + chartHeight - barHeight;
          return (
            <G key={`${item.label}-${index}`}>
              <Rect
                x={x}
                y={y}
                width={barWidth}
                height={Math.max(barHeight, 2)}
                rx={barWidth / 2}
                fill={item.value ? colors.primary : colors.primarySoft}
              />
              <SvgText
                x={x + barWidth / 2}
                y={height - 9}
                fontSize="10"
                fill={colors.secondaryText}
                textAnchor="middle"
              >
                {item.label}
              </SvgText>
            </G>
          );
        })}
      </Svg>
    </View>
  );
}

export function Donut({ data }) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const size = 174;
  const center = size / 2;
  const radius = 58;
  const stroke = 19;
  const circumference = 2 * Math.PI * radius;
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const palette = [colors.primary, colors.warning, colors.primaryDark];
  let offset = 0;

  return (
    <View style={styles.donutRow}>
      <View style={styles.donut}>
        <Svg width={size} height={size}>
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke={colors.border}
            strokeWidth={stroke}
            fill="none"
          />
          {data.map((item, index) => {
            const segment = total ? (item.value / total) * circumference : 0;
            const dashOffset = circumference / 4 - offset;
            offset += segment;
            return (
              <Circle
                key={item.label}
                cx={center}
                cy={center}
                r={radius}
                stroke={palette[index % palette.length]}
                strokeWidth={stroke}
                strokeDasharray={`${segment} ${circumference - segment}`}
                strokeDashoffset={dashOffset}
                strokeLinecap="butt"
                fill="none"
              />
            );
          })}
        </Svg>
        <View style={styles.donutCenter}>
          <Text style={styles.donutTotal}>{total}</Text>
          <Text style={styles.donutCaption}>vendas</Text>
        </View>
      </View>
      <View style={styles.legend}>
        {data.map((item, index) => (
          <View style={styles.legendRow} key={item.label}>
            <View
              style={[styles.legendDot, { backgroundColor: palette[index % palette.length] }]}
            />
            <Text style={styles.legendLabel}>{item.label}</Text>
            <Text style={styles.legendValue}>{item.value}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export function RankBars({ data }) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const max = Math.max(...data.map((item) => item.quantity), 1);
  if (!data.length) {
    return <Text style={styles.noRank}>As vendas dos produtos aparecerão aqui.</Text>;
  }
  return (
    <View style={styles.ranks}>
      {data.map((item, index) => (
        <View key={item.name} style={styles.rankItem}>
          <View style={styles.rankHeading}>
            <Text style={styles.rankName} numberOfLines={1}>
              <Text style={styles.rankNumber}>{index + 1}. </Text>
              {item.name}
            </Text>
            <Text style={styles.rankCount}>{item.quantity} un.</Text>
          </View>
          <View style={styles.rankTrack}>
            <View
              style={[
                styles.rankFill,
                { width: `${Math.max((item.quantity / max) * 100, 3)}%` },
              ]}
            />
          </View>
        </View>
      ))}
    </View>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
  kpi: {
    width: "48%",
    minHeight: 142,
    padding: 16,
    borderRadius: 22,
    backgroundColor: colors.surface,
    shadowColor: colors.cardShadow,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 2,
    justifyContent: "space-between",
  },
  kpiIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  kpiValue: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "800",
    marginTop: 10,
  },
  kpiLabel: {
    color: colors.secondaryText,
    fontSize: 12,
    fontWeight: "600",
  },
  chartWrap: {
    width: "100%",
    alignItems: "center",
    overflow: "hidden",
  },
  donutRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    minHeight: 180,
  },
  donut: {
    width: 174,
    height: 174,
    alignItems: "center",
    justifyContent: "center",
  },
  donutCenter: {
    position: "absolute",
    alignItems: "center",
  },
  donutTotal: {
    color: colors.text,
    fontSize: 24,
    fontWeight: "800",
  },
  donutCaption: {
    color: colors.secondaryText,
    fontSize: 12,
  },
  legend: {
    flex: 1,
    gap: 14,
    paddingLeft: 12,
  },
  legendRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  legendDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  legendLabel: {
    flex: 1,
    color: colors.secondaryText,
    fontSize: 12,
  },
  legendValue: {
    color: colors.text,
    fontWeight: "700",
  },
  ranks: {
    gap: 17,
  },
  rankItem: {
    gap: 8,
  },
  rankHeading: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  rankName: {
    flex: 1,
    color: colors.text,
    fontSize: 13,
    fontWeight: "600",
  },
  rankNumber: {
    color: colors.primary,
    fontWeight: "800",
  },
  rankCount: {
    color: colors.secondaryText,
    fontSize: 12,
  },
  rankTrack: {
    height: 8,
    borderRadius: 8,
    backgroundColor: colors.primarySoft,
    overflow: "hidden",
  },
  rankFill: {
    height: "100%",
    borderRadius: 8,
    backgroundColor: colors.primary,
  },
  noRank: {
    color: colors.secondaryText,
    paddingVertical: 16,
    textAlign: "center",
  },
  });
}
