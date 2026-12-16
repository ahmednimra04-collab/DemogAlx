import PropTypes from 'prop-types';
import { Page, Text, View, Document, StyleSheet } from '@react-pdf/renderer';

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
    paddingTop: 34,
    paddingBottom: 28,
    paddingHorizontal: 36,
    backgroundColor: '#FFFFFF',
    fontFamily: 'Helvetica',
    color: COLORS.ink,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    marginRight: 6,
    backgroundColor: COLORS.purple,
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
    marginTop: 14,
    marginBottom: 18,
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
  kpiLabel: {
    fontSize: 8,
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    fontFamily: 'Helvetica-Bold',
    color: COLORS.muted,
  },
  kpiLabelLight: {
    color: '#D9CFFF',
  },
  kpiValue: {
    marginTop: 6,
    fontSize: 22,
    fontFamily: 'Helvetica-Bold',
    color: COLORS.ink,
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
  kpiHint: {
    marginTop: 3,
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
    marginBottom: 9,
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
    marginRight: 14,
  },
  splitItemLast: {
    marginRight: 0,
  },
  splitLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  splitLabel: {
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: COLORS.ink,
  },
  splitPercent: {
    fontSize: 9,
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
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  th: {
    fontSize: 7.5,
    fontFamily: 'Helvetica-Bold',
    color: COLORS.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6.5,
    borderBottomWidth: 1,
    borderBottomColor: '#F4F1FA',
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  rangeCell: {
    width: 56,
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: COLORS.ink,
  },
  barCell: {
    flexGrow: 1,
    flexBasis: 0,
    paddingRight: 14,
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
    width: 38,
    fontSize: 9,
    color: COLORS.ink,
    textAlign: 'right',
  },
  numCellTotal: {
    width: 42,
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: COLORS.purple,
    textAlign: 'right',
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
  footer: {
    marginTop: 14,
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

const PdfReport = ({
  maleTotal = 0,
  femaleTotal = 0,
  totalVisits,
  ageGroups = [],
  reportNumber = 1,
}) => {
  const total = totalVisits ?? maleTotal + femaleTotal;
  const maleShare = total ? Math.round((maleTotal / total) * 100) : 0;
  const femaleShare = total ? Math.round((femaleTotal / total) * 100) : 0;

  const generatedAt = new Date().toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <Document title={`DemogAlx Customer Insights Report #${reportNumber}`} author="DemogAlx">
      <Page size="A4" style={styles.page}>
        <View style={styles.topBar}>
          <View style={styles.brandRow}>
            <View style={styles.brandDot} />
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

          <View style={[styles.kpiCard, styles.kpiCardPink, styles.kpiCardLast]}>
            <Text style={[styles.kpiLabel, { color: '#A03B70' }]}>Women</Text>
            <Text style={[styles.kpiValue, styles.kpiValuePink]}>{femaleTotal}</Text>
            <Text style={styles.kpiHint}>{femaleShare}% of all visits</Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Gender split</Text>
            <Text style={styles.sectionNote}>Share of all detected visits</Text>
          </View>

          <View style={styles.splitRow}>
            <View style={[styles.splitItem, styles.splitItemLast]}>
              <View style={styles.splitLabelRow}>
                <Text style={styles.splitLabel}>Men</Text>
                <Text style={[styles.splitPercent, { color: COLORS.blue }]}>
                  {maleShare}% · {maleTotal}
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
                <Text style={[styles.splitPercent, { color: COLORS.pink }]}>
                  {femaleShare}% · {femaleTotal}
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
            <Text style={styles.sectionNote}>Gender mix within each bracket</Text>
          </View>

          <View style={styles.tableHeader}>
            <Text style={[styles.th, { width: 56 }]}>Age group</Text>
            <Text style={[styles.th, styles.barCell]}>Gender mix</Text>
            <Text style={[styles.th, styles.numCell]}>Men</Text>
            <Text style={[styles.th, styles.numCell]}>Women</Text>
            <Text style={[styles.th, styles.numCellTotal]}>Total</Text>
          </View>

          {ageGroups.map((group, index) => {
            const rowTotal = group.men + group.women;
            const menWidth = rowTotal ? (group.men / rowTotal) * 100 : 0;
            const womenWidth = rowTotal ? (group.women / rowTotal) * 100 : 0;
            const isLast = index === ageGroups.length - 1;

            return (
              <View key={group.range} style={[styles.row, isLast && styles.rowLast]}>
                <Text style={styles.rangeCell}>{group.range}</Text>

                <View style={styles.barCell}>
                  <View style={styles.barTrack}>
                    {group.men > 0 && (
                      <View style={[styles.barMen, { width: `${menWidth}%` }]} />
                    )}
                    {group.women > 0 && (
                      <View style={[styles.barWomen, { width: `${womenWidth}%` }]} />
                    )}
                  </View>
                </View>

                <Text style={styles.numCell}>{group.men}</Text>
                <Text style={styles.numCell}>{group.women}</Text>
                <Text style={styles.numCellTotal}>{rowTotal}</Text>
              </View>
            );
          })}

          {ageGroups.length === 0 && (
            <Text style={[styles.kpiHint, { paddingVertical: 12 }]}>No visits recorded yet.</Text>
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
          </View>
        </View>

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
