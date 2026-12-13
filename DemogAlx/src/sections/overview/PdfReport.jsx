import PropTypes from 'prop-types';
import { Page, Text, View, Image, Document, StyleSheet } from '@react-pdf/renderer';

// ----------------------------------------------------------------------

const styles = StyleSheet.create({
  page: {
    padding: 36,
    backgroundColor: '#FFFFFF',
    fontFamily: 'Helvetica',
  },
  brand: {
    fontSize: 10,
    fontWeight: 700,
    letterSpacing: 2,
    color: '#5428D8',
    textTransform: 'uppercase',
  },
  title: {
    marginTop: 8,
    fontSize: 26,
    fontWeight: 700,
    color: '#2F2F2F',
  },
  meta: {
    marginTop: 6,
    fontSize: 10,
    color: '#6B6B7D',
  },
  row: {
    flexDirection: 'row',
    marginTop: 24,
    marginBottom: 16,
  },
  stat: {
    flexGrow: 1,
    marginRight: 10,
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ECECF1',
    backgroundColor: '#FAFAFB',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 700,
    color: '#2F2F2F',
  },
  statLabel: {
    marginTop: 4,
    fontSize: 9,
    color: '#6B6B7D',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  sectionTitle: {
    marginTop: 8,
    marginBottom: 8,
    fontSize: 12,
    fontWeight: 700,
    color: '#2F2F2F',
  },
  image: {
    width: '100%',
    marginBottom: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ECECF1',
  },
});

const PdfReport = ({ maleTotal = 0, femaleTotal = 0, weeklyVisitsImage, monthlyReportsImage }) => (
  <Document>
    <Page size="A4" style={styles.page}>
      <Text style={styles.brand}>DemogAlx</Text>

      <Text style={styles.title}>Customer Insights Report</Text>

      <Text style={styles.meta}>
        {`Generated ${new Date().toLocaleString()} · Age & gender detection`}
      </Text>

      <View style={styles.row}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{maleTotal}</Text>
          <Text style={styles.statLabel}>Men</Text>
        </View>

        <View style={styles.stat}>
          <Text style={styles.statValue}>{femaleTotal}</Text>
          <Text style={styles.statLabel}>Women</Text>
        </View>

        <View style={styles.stat}>
          <Text style={styles.statValue}>{maleTotal + femaleTotal}</Text>
          <Text style={styles.statLabel}>Total visits</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Gender split</Text>
      <Image style={styles.image} src={weeklyVisitsImage} />

      <Text style={styles.sectionTitle}>Visits by age group</Text>
      <Image style={styles.image} src={monthlyReportsImage} />
    </Page>
  </Document>
);

PdfReport.propTypes = {
  femaleTotal: PropTypes.number,
  maleTotal: PropTypes.number,
  monthlyReportsImage: PropTypes.string.isRequired,
  weeklyVisitsImage: PropTypes.string.isRequired,
};

export default PdfReport;
