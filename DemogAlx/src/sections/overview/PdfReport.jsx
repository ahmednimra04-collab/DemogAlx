import PropTypes from 'prop-types';
import { Page, Text, View, Image, Document, StyleSheet } from '@react-pdf/renderer';

import logoImage from 'src/assets/demogalx-logo.jpeg';

// ----------------------------------------------------------------------

const COLORS = {
  ink: '#2B2140',
  muted: '#6F678D',
  faint: '#F0EDF8',
  border: '#EAE4F5',
  purple: '#5428D8',
  violet: '#7C5CFC',
  pink: '#F0559B',
  blue: '#4F7DF3',
  sky: '#38BDF8',
  amber: '#F5A524',
  orange: '#FF9F43',
  mint: '#22C7A9',
};

const styles = StyleSheet.create({
  page: {
    paddingTop: 30,
    paddingBottom: 22,
    paddingHorizontal: 36,
    backgroundColor: '#FFFFFF',
    fontFamily: 'Helvetica',
    color: COLORS.ink,
    flexDirection: 'column',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  brandRow: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 25,
  },
  brandLogo: {
    position: 'absolute',
    left: 0,
    top: -3,
    width: 19.2,
    height: 18,
    objectFit: 'contain',
  },
  brand: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
    letterSpacing: 1.6,
    color: COLORS.purple,
    textTransform: 'uppercase',
  },
  date: {
    fontSize: 9,
    color: COLORS.muted,
  },
  title: {
    fontSize: 27,
    fontFamily: 'Times-Roman',
    color: COLORS.ink,
    letterSpacing: -0.3,
  },
  subtitle: {
    marginTop: 4,
    fontSize: 10,
    color: COLORS.muted,
  },
  stripe: {
    flexDirection: 'row',
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: 12,
    marginBottom: 16,
  },
  stripeSeg: {
    flexGrow: 1,
    height: 4,
  },
  kpiRow: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  kpiCard: {
    flexGrow: 1,
    flexBasis: 0,
    marginRight: 10,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: '#F6F2FF',
  },
  kpiCardLast: {
    marginRight: 0,
  },
  kpiCardPrimary: {
    backgroundColor: COLORS.purple,
  },
  kpiCardBlue: {
    backgroundColor: '#EAF2FF',
  },
  kpiCardPink: {
    backgroundColor: '#FFECF5',
  },
  kpiCardAmber: {
    backgroundColor: '#FFF4E1',
  },
  kpiLabel: {
    fontSize: 8,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    fontFamily: 'Helvetica-Bold',
    color: COLORS.muted,
  },
  kpiLabelLight: {
    color: '#D9CFFF',
  },
  kpiValue: {
    marginTop: 5,
    fontSize: 22,
    fontFamily: 'Helvetica-Bold',
    color: COLORS.ink,
    maxLines: 1,
  },
  kpiValueLight: {
    color: '#FFFFFF',
  },
  kpiValueBlue: {
    color: '#2D5CC7',
  },
  kpiValuePink: {
    color: '#C63B80',
  },
  kpiValueAmber: {
    color: '#B26A00',
  },
  kpiHint: {
    marginTop: 4,
    fontSize: 8,
    color: COLORS.muted,
  },
  kpiHintLight: {
    color: '#D9CFFF',
  },
  section: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 12,
    fontFamily: 'Helvetica-Bold',
    color: COLORS.ink,
  },
  sectionNote: {
    fontSize: 8,
    color: COLORS.muted,
  },
  splitRow: {
    flexDirection: 'row',
  },
  splitItem: {
    flexGrow: 1,
    flexBasis: 0,
    marginRight: 20,
  },
  splitItemLast: {
    marginRight: 0,
  },
  splitLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  splitLabel: {
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: COLORS.ink,
  },
  splitMeta: {
    fontSize: 8.5,
    color: COLORS.muted,
  },
  splitPercent: {
    fontFamily: 'Helvetica-Bold',
  },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.faint,
    overflow: 'hidden',
  },
  fill: {
    height: 8,
    borderRadius: 4,
  },
  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 7,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  th: {
    fontSize: 7,
    fontFamily: 'Helvetica-Bold',
    color: COLORS.muted,
    textTransform: 'uppercase',
    maxLines: 1,
  },
  thRight: {
    textAlign: 'right',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#F4F1FA',
  },
  rowSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 3,
    borderTopWidth: 1.5,
    borderTopColor: '#D9CFF5',
  },
  colRange: {
    width: 56,
    paddingRight: 8,
    flexShrink: 0,
  },
  colMen: {
    width: 46,
    paddingRight: 8,
    flexShrink: 0,
  },
  colWomen: {
    width: 52,
    paddingRight: 8,
    flexShrink: 0,
  },
  colRatio: {
    width: 54,
    paddingRight: 8,
    flexShrink: 0,
  },
  colShare: {
    width: 50,
    paddingRight: 8,
    flexShrink: 0,
  },
  colTotal: {
    width: 54,
    flexShrink: 0,
  },
  barCell: {
    flexGrow: 1,
    flexBasis: 0,
    paddingRight: 12,
  },
  rangeCell: {
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: COLORS.ink,
  },
  rangeCellSummary: {
    color: COLORS.purple,
  },
  barTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.faint,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  barMen: {
    height: 8,
    backgroundColor: COLORS.blue,
  },
  barWomen: {
    height: 8,
    backgroundColor: COLORS.pink,
  },
  numCell: {
    fontSize: 9,
    color: COLORS.ink,
    textAlign: 'right',
    maxLines: 1,
  },
  ratioCell: {
    fontSize: 8.5,
    color: COLORS.ink,
    textAlign: 'right',
    maxLines: 1,
  },
  shareCell: {
    fontSize: 9,
    color: COLORS.muted,
    textAlign: 'right',
    maxLines: 1,
  },
  totalCell: {
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: COLORS.purple,
    textAlign: 'right',
    maxLines: 1,
  },
  summaryCell: {
    fontFamily: 'Helvetica-Bold',
    color: COLORS.ink,
  },
  summaryTotal: {
    fontFamily: 'Helvetica-Bold',
    color: COLORS.purple,
  },
  emptyNote: {
    paddingVertical: 16,
    fontSize: 9,
    color: COLORS.muted,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  legendDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 4,
  },
  legendText: {
    fontSize: 8,
    color: COLORS.muted,
  },
  legendHint: {
    fontSize: 8,
    color: '#8A82A8',
  },
  highlightRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  highlightCard: {
    flexGrow: 1,
    flexBasis: 0,
    marginRight: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: COLORS.faint,
  },
  highlightCardLast: {
    marginRight: 0,
  },
  highlightCardPurple: {
    backgroundColor: '#F6F2FF',
  },
  highlightCardBlue: {
    backgroundColor: '#EAF2FF',
  },
  highlightCardPink: {
    backgroundColor: '#FFECF5',
  },
  highlightLabel: {
    fontSize: 7.5,
    fontFamily: 'Helvetica-Bold',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: COLORS.muted,
  },
  highlightValue: {
    marginTop: 4,
    fontSize: 18,
    fontFamily: 'Helvetica-Bold',
  },
  highlightHint: {
    marginTop: 4,
    fontSize: 8,
    color: COLORS.muted,
  },
  footer: {
    marginTop: 'auto',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  footerText: {
    fontSize: 8,
    color: '#8A82A8',
  },
});

const STRIPE_COLORS = [COLORS.purple, COLORS.violet, COLORS.pink, COLORS.amber, COLORS.mint];

function formatRatio(primary, secondary) {
  if (!primary && !secondary) {
    return '—';
  }

  if (!secondary) {
    return `${primary} : 0`;
  }

  const value = primary / secondary;
  return `${value >= 10 ? value.toFixed(0) : value.toFixed(2)} : 1`;
}

function formatShare(value, total) {
  if (!total) {
    return '0.0%';
  }

  return `${((value / total) * 100).toFixed(1)}%`;
}

const PdfReport = ({
  maleTotal = 0,
  femaleTotal = 0,
  totalVisits,
  ageGroups = [],
  reportNumber = 1,
}) => {
  const total = totalVisits ?? maleTotal + femaleTotal;
  const maleShare = total ? Math.round((maleTotal / total) * 100) : 0;
  const femaleShare = total ? 100 - maleShare : 0;
  const genderRatio = formatRatio(maleTotal, femaleTotal);

  const visitGroups = ageGroups
    .map((group) => {
      const rowTotal = group.men + group.women;
      let ratioValue = 0;
      if (group.women > 0) {
        ratioValue = group.men / group.women;
      } else if (group.men > 0) {
        ratioValue = Infinity;
      }
      return { ...group, rowTotal, ratioValue };
    })
    .filter((group) => group.rowTotal > 0);

  const largestGroup = visitGroups.reduce(
    (largest, group) => (!largest || group.rowTotal > largest.rowTotal ? group : largest),
    null
  );

  const highestRatioGroup = visitGroups.reduce(
    (highest, group) => (!highest || group.ratioValue > highest.ratioValue ? group : highest),
    null
  );

  const generatedAt = new Date().toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const renderBar = (menWidth, womenWidth) => (
    <View style={styles.barTrack}>
      {menWidth > 0 && <View style={[styles.barMen, { width: `${menWidth}%` }]} />}
      {womenWidth > 0 && <View style={[styles.barWomen, { width: `${womenWidth}%` }]} />}
    </View>
  );

  return (
    <Document title={`DemogAlx Customer Insights Report #${reportNumber}`} author="DemogAlx">
      <Page size="A4" style={styles.page}>
        <View style={styles.topBar}>
          <View style={styles.brandRow}>
            <Image src={logoImage} style={styles.brandLogo} />
            <Text style={styles.brand}>DemogAlx</Text>
          </View>

          <Text style={styles.date}>{generatedAt}</Text>
        </View>

        <Text style={styles.title}>Customer Insights Report</Text>
        <Text style={styles.subtitle}>Age &amp; gender analytics snapshot for detected visits</Text>

        <View style={styles.stripe}>
          {STRIPE_COLORS.map((color) => (
            <View key={color} style={[styles.stripeSeg, { backgroundColor: color }]} />
          ))}
        </View>

        <View style={styles.kpiRow}>
          <View style={[styles.kpiCard, styles.kpiCardPrimary]}>
            <Text style={[styles.kpiLabel, styles.kpiLabelLight]}>Total visits</Text>
            <Text style={[styles.kpiValue, styles.kpiValueLight]}>{total}</Text>
            <Text style={[styles.kpiHint, styles.kpiHintLight]}>All age groups combined</Text>
          </View>

          <View style={[styles.kpiCard, styles.kpiCardBlue]}>
            <Text style={[styles.kpiLabel, { color: '#3F5F9E' }]}>Men</Text>
            <Text style={[styles.kpiValue, styles.kpiValueBlue]}>{maleTotal}</Text>
            <Text style={styles.kpiHint}>{maleShare}% of all visits</Text>
          </View>

          <View style={[styles.kpiCard, styles.kpiCardPink]}>
            <Text style={[styles.kpiLabel, { color: '#A03B70' }]}>Women</Text>
            <Text style={[styles.kpiValue, styles.kpiValuePink]}>{femaleTotal}</Text>
            <Text style={styles.kpiHint}>{femaleShare}% of all visits</Text>
          </View>

          <View style={[styles.kpiCard, styles.kpiCardAmber, styles.kpiCardLast]}>
            <Text style={[styles.kpiLabel, { color: '#9A6412' }]}>Men : Women</Text>
            <Text style={[styles.kpiValue, styles.kpiValueAmber]}>{genderRatio}</Text>
            <Text style={styles.kpiHint}>Men per woman</Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Gender split</Text>
            <Text style={styles.sectionNote}>Men : Women ratio · {genderRatio}</Text>
          </View>

          <View style={styles.splitRow}>
            <View style={styles.splitItem}>
              <View style={styles.splitLabelRow}>
                <Text style={styles.splitLabel}>Men</Text>
                <Text style={styles.splitMeta}>
                  <Text style={[styles.splitPercent, { color: COLORS.blue }]}>{maleShare}%</Text> ·{' '}
                  {maleTotal} visits
                </Text>
              </View>

              <View style={styles.track}>
                <View
                  style={[
                    styles.fill,
                    { width: `${maleShare}%`, backgroundColor: COLORS.blue },
                  ]}
                />
              </View>
            </View>

            <View style={[styles.splitItem, styles.splitItemLast]}>
              <View style={styles.splitLabelRow}>
                <Text style={styles.splitLabel}>Women</Text>
                <Text style={styles.splitMeta}>
                  <Text style={[styles.splitPercent, { color: COLORS.pink }]}>
                    {femaleShare}%
                  </Text>{' '}
                  · {femaleTotal} visits
                </Text>
              </View>

              <View style={styles.track}>
                <View
                  style={[
                    styles.fill,
                    { width: `${femaleShare}%`, backgroundColor: COLORS.pink },
                  ]}
                />
              </View>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Visits by age group</Text>
            <Text style={styles.sectionNote}>M : W = men per woman · Share = % of all visits</Text>
          </View>

          <View style={styles.tableHeader}>
            <Text style={[styles.th, styles.colRange]}>Age group</Text>
            <Text style={[styles.th, styles.barCell]}>Gender mix</Text>
            <Text style={[styles.th, styles.thRight, styles.colMen]}>Men</Text>
            <Text style={[styles.th, styles.thRight, styles.colWomen]}>Women</Text>
            <Text style={[styles.th, styles.thRight, styles.colRatio]}>M : W</Text>
            <Text style={[styles.th, styles.thRight, styles.colShare]}>Share</Text>
            <Text style={[styles.th, styles.thRight, styles.colTotal]}>Total</Text>
          </View>

          {ageGroups.map((group) => {
            const rowTotal = group.men + group.women;
            const menWidth = rowTotal ? (group.men / rowTotal) * 100 : 0;
            const womenWidth = rowTotal ? (group.women / rowTotal) * 100 : 0;

            return (
              <View key={group.range} style={styles.row}>
                <Text style={[styles.rangeCell, styles.colRange]}>{group.range}</Text>

                <View style={styles.barCell}>{renderBar(menWidth, womenWidth)}</View>

                <Text style={[styles.numCell, styles.colMen]}>{group.men}</Text>
                <Text style={[styles.numCell, styles.colWomen]}>{group.women}</Text>
                <Text style={[styles.ratioCell, styles.colRatio]}>
                  {formatRatio(group.men, group.women)}
                </Text>
                <Text style={[styles.shareCell, styles.colShare]}>
                  {formatShare(rowTotal, total)}
                </Text>
                <Text style={[styles.totalCell, styles.colTotal]}>{rowTotal}</Text>
              </View>
            );
          })}

          {ageGroups.length === 0 && (
            <Text style={styles.emptyNote}>No visits recorded yet.</Text>
          )}

          {ageGroups.length > 0 && (
            <View style={styles.rowSummary}>
              <Text style={[styles.rangeCell, styles.rangeCellSummary, styles.colRange]}>
                All ages
              </Text>

              <View style={styles.barCell}>{renderBar(maleShare, femaleShare)}</View>

              <Text style={[styles.numCell, styles.summaryCell, styles.colMen]}>{maleTotal}</Text>
              <Text style={[styles.numCell, styles.summaryCell, styles.colWomen]}>
                {femaleTotal}
              </Text>
              <Text style={[styles.ratioCell, styles.summaryCell, styles.colRatio]}>
                {genderRatio}
              </Text>
              <Text style={[styles.shareCell, styles.summaryCell, styles.colShare]}>
                {total ? '100.0%' : '0.0%'}
              </Text>
              <Text style={[styles.totalCell, styles.summaryTotal, styles.colTotal]}>{total}</Text>
            </View>
          )}

          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: COLORS.blue }]} />
              <Text style={styles.legendText}>Men</Text>
            </View>

            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: COLORS.pink }]} />
              <Text style={styles.legendText}>Women</Text>
            </View>

            <Text style={styles.legendHint}>
              Percentages are rounded; ratios are expressed per woman.
            </Text>
          </View>
        </View>

        {largestGroup && highestRatioGroup && (
          <View style={[styles.section, { marginBottom: 0 }]}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Key takeaways</Text>
              <Text style={styles.sectionNote}>Standout ratios from current visits</Text>
            </View>

            <View style={styles.highlightRow}>
              <View style={[styles.highlightCard, styles.highlightCardPurple]}>
                <Text style={styles.highlightLabel}>Largest age group</Text>
                <Text style={[styles.highlightValue, { color: COLORS.purple }]}>
                  {largestGroup.range}
                </Text>
                <Text style={styles.highlightHint}>
                  {largestGroup.rowTotal} visits · {formatShare(largestGroup.rowTotal, total)} of
                  all visits
                </Text>
              </View>

              <View style={[styles.highlightCard, styles.highlightCardBlue]}>
                <Text style={styles.highlightLabel}>Highest men : women</Text>
                <Text style={[styles.highlightValue, { color: '#2D5CC7' }]}>
                  {highestRatioGroup.range}
                </Text>
                <Text style={styles.highlightHint}>
                  {highestRatioGroup.women === 0
                    ? `${highestRatioGroup.men} men, no women recorded`
                    : `${formatRatio(highestRatioGroup.men, highestRatioGroup.women)} men per woman`}
                </Text>
              </View>

              <View style={[styles.highlightCard, styles.highlightCardPink, styles.highlightCardLast]}>
                <Text style={styles.highlightLabel}>Overall balance</Text>
                <Text style={[styles.highlightValue, { color: '#C63B80' }]}>{genderRatio}</Text>
                <Text style={styles.highlightHint}>
                  Men {maleShare}% · Women {femaleShare}%
                </Text>
              </View>
            </View>
          </View>
        )}

        <View style={styles.footer}>
          <Text style={styles.footerText}>DemogAlx · Customer Insights Report</Text>
          <Text style={styles.footerText}>Report #{reportNumber} · Page 1 of 1</Text>
        </View>
      </Page>
    </Document>
  );
};

PdfReport.propTypes = {
  ageGroups: PropTypes.arrayOf(
    PropTypes.shape({
      men: PropTypes.number,
      range: PropTypes.string,
      women: PropTypes.number,
    })
  ),
  femaleTotal: PropTypes.number,
  maleTotal: PropTypes.number,
  reportNumber: PropTypes.number,
  totalVisits: PropTypes.number,
};

export default PdfReport;
