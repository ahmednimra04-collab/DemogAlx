import * as htmlToImage from 'html-to-image';
import { PDFDownloadLink } from '@react-pdf/renderer';
import { useRef, useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import Snackbar from '@mui/material/Snackbar';
import Grid from '@mui/material/Unstable_Grid2';
import Typography from '@mui/material/Typography';

import { fetchAggregatedPredictions } from 'src/apiService';

import Iconify from 'src/components/iconify';

import Cards from '../Cards';
import PdfReport from '../PdfReport';
import ShopVisits from '../ShopVisits';
import MonthlyReports from '../MonthlyReports';

// ----------------------------------------------------------------------

const AGE_RANGES = ['0-10', '11-20', '21-30', '31-40', '41-50', '51-60', '61+'];

function sumValues(rangeMap) {
  return Object.values(rangeMap ?? {}).reduce((total, value) => total + value, 0);
}

// ----------------------------------------------------------------------

export default function AppView() {
  const [data, setData] = useState(null);
  const [apiError, setApiError] = useState(null);
  const [reportError, setReportError] = useState(false);
  const [reportCount, setReportCount] = useState(() => {
    const storedCount = localStorage.getItem('reportCount');
    return storedCount ? parseInt(storedCount, 10) : 0;
  });
  const [weeklyVisitsImage, setWeeklyVisitsImage] = useState('');
  const [monthlyReportsImage, setMonthlyReportsImage] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDownloadReady, setIsDownloadReady] = useState(false);
  const weeklyVisitsRef = useRef();
  const monthlyReportsRef = useRef();

  const fetchData = useCallback(async () => {
    try {
      const result = await fetchAggregatedPredictions();
      setData(result ?? {});
      setApiError(null);
    } catch (fetchError) {
      setApiError(fetchError.message);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const intervalId = setInterval(fetchData, 5 * 1000);
    return () => clearInterval(intervalId);
  }, [fetchData]);

  const generateReport = async () => {
    if (isGenerating || !weeklyVisitsRef.current || !monthlyReportsRef.current) {
      return;
    }

    setIsGenerating(true);

    try {
      const [weeklyVisitsImg, monthlyReportsImg] = await Promise.all([
        htmlToImage.toPng(weeklyVisitsRef.current),
        htmlToImage.toPng(monthlyReportsRef.current),
      ]);

      setWeeklyVisitsImage(weeklyVisitsImg);
      setMonthlyReportsImage(monthlyReportsImg);

      setReportCount((prevCount) => {
        const newCount = prevCount + 1;
        localStorage.setItem('reportCount', String(newCount));
        return newCount;
      });

      setIsDownloadReady(true);
    } catch (error) {
      setReportError(true);
    } finally {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    if (!isDownloadReady) {
      return;
    }

    document.getElementById('pdf-download-link')?.click();
    setIsDownloadReady(false);
  }, [isDownloadReady]);

  if (!data) {
    if (apiError) {
      return (
        <Card sx={{ mt: { xs: 2, md: 4 }, p: { xs: 4, md: 6 }, maxWidth: 560, mx: 'auto', textAlign: 'center' }}>
          <Box
            sx={{
              width: 56,
              height: 56,
              mx: 'auto',
              mb: 2.5,
              display: 'grid',
              placeItems: 'center',
              borderRadius: '50%',
              color: 'error.main',
              backgroundColor: 'error.lighter',
            }}
          >
            <Iconify icon="tabler:alert-triangle" width={26} />
          </Box>

          <Typography variant="h4">Detection service is offline</Typography>

          <Typography sx={{ mt: 1.5, mx: 'auto', maxWidth: 420, color: 'text.secondary' }}>
            {apiError}
          </Typography>

          <Button
            variant="contained"
            sx={{ mt: 3.5 }}
            onClick={fetchData}
            startIcon={<Iconify icon="tabler:refresh" />}
          >
            Try again
          </Button>

          <Typography variant="caption" sx={{ mt: 3, display: 'block', color: 'text.disabled' }}>
            Start the backend with: python backapi.py
          </Typography>
        </Card>
      );
    }

    return (
      <Box>
        <Stack spacing={1.5} sx={{ mb: { xs: 4, md: 5 } }}>
          <Skeleton width={80} height={12} sx={{ bgcolor: 'grey.100' }} />
          <Skeleton width="min(520px, 90%)" height={48} sx={{ bgcolor: 'grey.100' }} />
          <Skeleton width="min(380px, 80%)" height={18} sx={{ bgcolor: 'grey.100' }} />
        </Stack>

        <Grid container spacing={{ xs: 2, md: 3 }}>
          {[0, 1, 2, 3].map((item) => (
            <Grid key={item} xs={12} sm={6} lg={3}>
              <Skeleton variant="rounded" height={172} sx={{ borderRadius: 3, bgcolor: 'grey.100' }} />
            </Grid>
          ))}

          <Grid xs={12} md={7} lg={8}>
            <Skeleton variant="rounded" height={430} sx={{ borderRadius: 3, bgcolor: 'grey.100' }} />
          </Grid>

          <Grid xs={12} md={5} lg={4}>
            <Skeleton variant="rounded" height={430} sx={{ borderRadius: 3, bgcolor: 'grey.100' }} />
          </Grid>
        </Grid>
      </Box>
    );
  }

  const maleByRange = data.Male ?? {};
  const femaleByRange = data.Female ?? {};

  const labels = AGE_RANGES.filter((range) => range in maleByRange || range in femaleByRange);

  const maleVisits = sumValues(maleByRange);
  const femaleVisits = sumValues(femaleByRange);
  const weeklyVisits = maleVisits + femaleVisits;

  const maleShare = weeklyVisits ? Math.round((maleVisits / weeklyVisits) * 100) : 0;
  const femaleShare = weeklyVisits ? Math.round((femaleVisits / weeklyVisits) * 100) : 0;

  const hasData = labels.length > 0;

  const today = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <Box sx={{ width: 1 }}>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        alignItems={{ xs: 'flex-start', md: 'flex-end' }}
        justifyContent="space-between"
        spacing={3}
        sx={{ mb: { xs: 4, md: 5 } }}
      >
        <Box>
          <Typography variant="overline" sx={{ color: 'primary.main' }}>
            Overview
          </Typography>

          <Typography variant="h2" component="h1" sx={{ mt: 1.5, maxWidth: 620 }}>
            Customer insights, at a glance
          </Typography>

          <Typography variant="body1" sx={{ mt: 1.5, maxWidth: 540, color: 'text.secondary' }}>
            Real-time age and gender analytics across every visit, refreshed automatically.
          </Typography>
        </Box>

        <Stack direction="row" spacing={2.5} alignItems="center">
          <Typography
            variant="caption"
            sx={{ display: { xs: 'none', sm: 'block' }, color: 'text.secondary' }}
          >
            {today}
          </Typography>

          <Button
            variant="contained"
            size="large"
            onClick={generateReport}
            disabled={isGenerating || !hasData}
            startIcon={<Iconify icon="tabler:download" width={18} />}
            sx={{ whiteSpace: 'nowrap', px: 3 }}
          >
            {isGenerating ? 'Preparing…' : 'Download report'}
          </Button>
        </Stack>
      </Stack>

      <Grid container spacing={{ xs: 2, md: 3 }}>
        <Grid xs={12} sm={6} lg={3}>
          <Cards
            title="Total visits"
            total={weeklyVisits}
            caption="All age groups combined"
            tone="dark"
            icon={<Iconify icon="tabler:users" width={20} />}
            sx={{ height: 1 }}
          />
        </Grid>

        <Grid xs={12} sm={6} lg={3}>
          <Cards
            title="Men"
            total={maleVisits}
            progress={maleShare}
            caption={`${maleShare}% of all visits`}
            tone="mint"
            icon={<Iconify icon="tabler:gender-male" width={20} />}
            sx={{ height: 1 }}
          />
        </Grid>

        <Grid xs={12} sm={6} lg={3}>
          <Cards
            title="Women"
            total={femaleVisits}
            progress={femaleShare}
            caption={`${femaleShare}% of all visits`}
            tone="pink"
            icon={<Iconify icon="tabler:gender-female" width={20} />}
            sx={{ height: 1 }}
          />
        </Grid>

        <Grid xs={12} sm={6} lg={3}>
          <Cards
            title="Reports"
            total={reportCount}
            caption="Generated on this device"
            tone="lavender"
            icon={<Iconify icon="tabler:file-text" width={20} />}
            sx={{ height: 1 }}
          />
        </Grid>

        {hasData ? (
          <>
            <Grid xs={12} md={7} lg={8} ref={monthlyReportsRef}>
              <MonthlyReports
                title="Visits by age group"
                subheader="Visitor distribution across age brackets"
                chart={{
                  labels,
                  series: [
                    { name: 'Men', data: labels.map((range) => maleByRange[range] ?? 0) },
                    { name: 'Women', data: labels.map((range) => femaleByRange[range] ?? 0) },
                  ],
                  colors: ['#5428D8', '#D9A7C3'],
                }}
                sx={{ height: 1 }}
              />
            </Grid>

            <Grid xs={12} md={5} lg={4} ref={weeklyVisitsRef}>
              <ShopVisits
                title="Gender split"
                subheader="Share of all detected visits"
                chart={{
                  series: [
                    { label: 'Women', value: femaleVisits },
                    { label: 'Men', value: maleVisits },
                  ],
                  colors: ['#D9A7C3', '#5428D8'],
                }}
                sx={{ height: 1 }}
              />
            </Grid>
          </>
        ) : (
          <Grid xs={12}>
            <Card sx={{ p: { xs: 4, md: 6 }, textAlign: 'center' }}>
              <Box
                sx={{
                  width: 56,
                  height: 56,
                  mx: 'auto',
                  mb: 2.5,
                  display: 'grid',
                  placeItems: 'center',
                  borderRadius: '50%',
                  color: 'primary.main',
                  backgroundColor: 'primary.lighter',
                }}
              >
                <Iconify icon="tabler:video" width={26} />
              </Box>

              <Typography variant="h4">No detections yet</Typography>

              <Typography sx={{ mt: 1.5, mx: 'auto', maxWidth: 420, color: 'text.secondary' }}>
                Start the webcam detection script and stand in front of the camera — visits will
                show up here within seconds.
              </Typography>
            </Card>
          </Grid>
        )}
      </Grid>

      <Snackbar
        open={reportError}
        autoHideDuration={4000}
        onClose={() => setReportError(false)}
        message="Could not generate the report. Please try again."
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />

      {weeklyVisitsImage && monthlyReportsImage && (
        <PDFDownloadLink
          id="pdf-download-link"
          document={
            <PdfReport
              maleTotal={maleVisits}
              femaleTotal={femaleVisits}
              weeklyVisitsImage={weeklyVisitsImage}
              monthlyReportsImage={monthlyReportsImage}
            />
          }
          fileName={`DemogAlx-report_${reportCount}.pdf`}
          className="hidden-link"
        />
      )}
    </Box>
  );
}
