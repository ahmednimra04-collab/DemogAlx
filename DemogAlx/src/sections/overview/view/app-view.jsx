import { useMemo, useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import Snackbar from '@mui/material/Snackbar';
import Grid from '@mui/material/Unstable_Grid2';
import Typography from '@mui/material/Typography';

import usePolling from 'src/hooks/use-polling';

import { fetchAggregatedPredictions } from 'src/apiService';

import Iconify from 'src/components/iconify';

import Cards from '../Cards';
import GenderSplit from '../GenderSplit';
import AgeGroupVisits from '../AgeGroupVisits';

// ----------------------------------------------------------------------

const AGE_RANGES = ['0-10', '11-20', '21-30', '31-40', '41-50', '51-60', '61+'];
const POLL_INTERVAL_MS = 5000;

function sumValues(rangeMap) {
  return Object.values(rangeMap ?? {}).reduce((total, value) => total + value, 0);
}

function readStoredReportCount() {
  try {
    const storedCount = Number.parseInt(localStorage.getItem('reportCount') ?? '', 10);
    return Number.isFinite(storedCount) && storedCount >= 0 ? storedCount : 0;
  } catch (storageError) {
    return 0;
  }
}

// ----------------------------------------------------------------------

export default function AppView() {
  const {
    data,
    error: apiError,
    isStale,
    refresh,
  } = usePolling(fetchAggregatedPredictions, { intervalMs: POLL_INTERVAL_MS });

  const [reportError, setReportError] = useState(false);
  const [reportCount, setReportCount] = useState(readStoredReportCount);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('reportCount', String(reportCount));
    } catch (storageError) {
      // Local storage can be unavailable in private or restricted contexts.
    }
  }, [reportCount]);

  const derived = useMemo(() => {
    const maleByRange = data?.Male ?? {};
    const femaleByRange = data?.Female ?? {};
    const labels = AGE_RANGES.filter((range) => range in maleByRange || range in femaleByRange);
    const maleVisits = sumValues(maleByRange);
    const femaleVisits = sumValues(femaleByRange);
    const totalVisits = maleVisits + femaleVisits;

    return {
      femaleByRange,
      femaleShare: totalVisits ? Math.round((femaleVisits / totalVisits) * 100) : 0,
      femaleVisits,
      labels,
      maleByRange,
      maleShare: totalVisits ? Math.round((maleVisits / totalVisits) * 100) : 0,
      maleVisits,
      totalVisits,
    };
  }, [data]);

  const hasData = derived.labels.length > 0;

  const ageChart = useMemo(
    () => ({
      labels: derived.labels,
      series: [
        { name: 'Men', data: derived.labels.map((range) => derived.maleByRange[range] ?? 0) },
        { name: 'Women', data: derived.labels.map((range) => derived.femaleByRange[range] ?? 0) },
      ],
      colors: ['#4F7DF3', '#F0559B'],
    }),
    [derived]
  );

  const genderChart = useMemo(
    () => ({
      series: [
        { label: 'Women', value: derived.femaleVisits },
        { label: 'Men', value: derived.maleVisits },
      ],
      colors: ['#F0559B', '#4F7DF3'],
    }),
    [derived]
  );

  const today = useMemo(
    () =>
      new Date().toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
    []
  );

  const generateReport = async () => {
    if (isGenerating || !hasData) {
      return;
    }

    setIsGenerating(true);

    try {
      const [{ pdf }, fileSaverModule, { default: PdfReport }] = await Promise.all([
        import('@react-pdf/renderer'),
        import('file-saver'),
        import('../PdfReport'),
      ]);

      const saveAs = fileSaverModule.saveAs ?? fileSaverModule.default;
      const reportNumber = reportCount + 1;

      const ageGroups = derived.labels.map((range) => ({
        range,
        men: derived.maleByRange[range] ?? 0,
        women: derived.femaleByRange[range] ?? 0,
      }));

      const blob = await pdf(
        <PdfReport
          maleTotal={derived.maleVisits}
          femaleTotal={derived.femaleVisits}
          totalVisits={derived.totalVisits}
          ageGroups={ageGroups}
          reportNumber={reportNumber}
        />
      ).toBlob();

      saveAs(blob, `DemogAlx-report_${reportNumber}.pdf`);
      setReportCount((count) => count + 1);
    } catch (generationError) {
      setReportError(true);
    } finally {
      setIsGenerating(false);
    }
  };

  if (!data) {
    if (apiError) {
      return (
        <Card
          sx={{
            mt: { xs: 2, md: 4 },
            p: { xs: 4, md: 6 },
            maxWidth: 560,
            mx: 'auto',
            textAlign: 'center',
            background:
              'radial-gradient(circle at 100% 0%, rgba(240, 85, 155, 0.14), transparent 45%), radial-gradient(circle at 0% 100%, rgba(56, 189, 248, 0.14), transparent 45%), #FFFFFF',
          }}
        >
          <Box
            sx={{
              width: 60,
              height: 60,
              mx: 'auto',
              mb: 2.5,
              display: 'grid',
              placeItems: 'center',
              borderRadius: '50%',
              color: '#FFFFFF',
              background: 'linear-gradient(135deg, #F0559B 0%, #FF7A59 100%)',
              boxShadow: '0 14px 26px -12px rgba(240, 85, 155, 0.85)',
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
            onClick={refresh}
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
        <Skeleton
          variant="rounded"
          height={230}
          sx={{ mb: { xs: 4, md: 5 }, borderRadius: '28px', bgcolor: 'rgba(84, 40, 216, 0.14)' }}
        />

        <Grid container spacing={{ xs: 2, md: 3 }}>
          {[0, 1, 2, 3].map((item) => (
            <Grid key={item} xs={12} sm={6} lg={3}>
              <Skeleton
                variant="rounded"
                height={176}
                sx={{ borderRadius: '20px', bgcolor: 'rgba(84, 40, 216, 0.09)' }}
              />
            </Grid>
          ))}

          <Grid xs={12} md={7} lg={8}>
            <Skeleton
              variant="rounded"
              height={430}
              sx={{ borderRadius: '20px', bgcolor: 'rgba(84, 40, 216, 0.09)' }}
            />
          </Grid>

          <Grid xs={12} md={5} lg={4}>
            <Skeleton
              variant="rounded"
              height={430}
              sx={{ borderRadius: '20px', bgcolor: 'rgba(240, 85, 155, 0.09)' }}
            />
          </Grid>
        </Grid>
      </Box>
    );
  }

  return (
    <Box sx={{ width: 1 }}>
      {isStale && (
        <Alert
          severity="warning"
          action={
            <Button color="inherit" size="small" onClick={refresh}>
              Retry
            </Button>
          }
          sx={{
            mb: 3,
            borderRadius: '16px',
            color: '#7A4B05',
            backgroundColor: '#FFF7E6',
            border: '1px solid rgba(245, 165, 36, 0.4)',
            '& .MuiAlert-icon': { color: '#D98E0B' },
            '& .MuiAlert-action': { alignItems: 'center' },
          }}
        >
          Live updates are paused, so you’re seeing the last data received.
          {apiError ? ` (${apiError})` : ''}
        </Alert>
      )}

      {/* Hero banner */}
      <Box
        sx={{
          position: 'relative',
          overflow: 'hidden',
          borderRadius: { xs: '24px', md: '32px' },
          p: { xs: 3, sm: 4, md: 5 },
          mb: { xs: 4, md: 5 },
          color: '#FFFFFF',
          background:
            'linear-gradient(125deg, #2F168F 0%, #5428D8 30%, #8B45DD 56%, #E34D97 80%, #FF9F43 100%)',
          boxShadow: '0 28px 64px -30px rgba(84, 40, 216, 0.8)',
          '&::before': {
            content: '""',
            position: 'absolute',
            width: 320,
            height: 320,
            borderRadius: '50%',
            top: -160,
            right: -60,
            background: 'radial-gradient(circle, rgba(255, 255, 255, 0.28), transparent 68%)',
            pointerEvents: 'none',
          },
          '&::after': {
            content: '""',
            position: 'absolute',
            width: 280,
            height: 280,
            borderRadius: '50%',
            bottom: -170,
            left: 120,
            background: 'radial-gradient(circle, rgba(56, 189, 248, 0.42), transparent 68%)',
            pointerEvents: 'none',
          },
        }}
      >
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            width: 240,
            height: 240,
            borderRadius: '50%',
            border: '38px solid rgba(255, 255, 255, 0.07)',
            right: { xs: -100, md: 110 },
            bottom: { xs: -120, md: -130 },
            pointerEvents: 'none',
          }}
        />

        <Stack
          direction={{ xs: 'column', md: 'row' }}
          alignItems={{ xs: 'flex-start', md: 'flex-end' }}
          justifyContent="space-between"
          spacing={3}
          sx={{ position: 'relative', zIndex: 1 }}
        >
          <Box>
            <Typography
              variant="overline"
              sx={{ color: 'rgba(255, 255, 255, 0.82)', letterSpacing: '0.16em' }}
            >
              Overview
            </Typography>

            <Typography
              variant="h2"
              component="h1"
              sx={{ mt: 1.5, maxWidth: 640, color: '#FFFFFF' }}
            >
              Customer insights, at a glance
            </Typography>

            <Typography
              variant="body1"
              sx={{ mt: 1.5, maxWidth: 540, color: 'rgba(255, 255, 255, 0.86)' }}
            >
              Real-time age and gender analytics across every visit, refreshed automatically.
            </Typography>
          </Box>

          <Stack
            direction="row"
            spacing={2}
            alignItems="center"
            flexWrap="wrap"
            useFlexGap
            sx={{ rowGap: 2 }}
          >
            <Box
              sx={{
                px: 2,
                py: 1,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 1,
                borderRadius: 999,
                backgroundColor: 'rgba(255, 255, 255, 0.16)',
                border: '1px solid rgba(255, 255, 255, 0.26)',
                whiteSpace: 'nowrap',
              }}
            >
              <Iconify icon="tabler:calendar" width={16} />
              <Typography variant="caption" sx={{ color: '#FFFFFF', fontWeight: 600 }}>
                {today}
              </Typography>
            </Box>

            <Button
              variant="contained"
              size="large"
              onClick={generateReport}
              disabled={isGenerating || !hasData}
              startIcon={<Iconify icon="tabler:download" width={18} />}
              sx={{
                whiteSpace: 'nowrap',
                px: 3,
                color: '#3B1FA8',
                backgroundColor: '#FFFFFF',
                boxShadow: '0 16px 30px -16px rgba(20, 8, 60, 0.65)',
                '&:hover': { backgroundColor: '#F6F0FF', color: '#2F168F' },
                '&.Mui-disabled': {
                  color: 'rgba(59, 31, 168, 0.55)',
                  backgroundColor: 'rgba(255, 255, 255, 0.55)',
                },
              }}
            >
              {isGenerating ? 'Preparing…' : 'Download report'}
            </Button>
          </Stack>
        </Stack>
      </Box>

      <Grid container spacing={{ xs: 2, md: 3 }}>
        <Grid xs={12} sm={6} lg={3}>
          <Cards
            title="Total visits"
            total={derived.totalVisits}
            caption="All age groups combined"
            tone="dark"
            icon={<Iconify icon="tabler:users" width={20} />}
            sx={{ height: 1 }}
          />
        </Grid>

        <Grid xs={12} sm={6} lg={3}>
          <Cards
            title="Men"
            total={derived.maleVisits}
            progress={derived.maleShare}
            caption={`${derived.maleShare}% of all visits`}
            tone="blue"
            icon={<Iconify icon="tabler:gender-male" width={20} />}
            sx={{ height: 1 }}
          />
        </Grid>

        <Grid xs={12} sm={6} lg={3}>
          <Cards
            title="Women"
            total={derived.femaleVisits}
            progress={derived.femaleShare}
            caption={`${derived.femaleShare}% of all visits`}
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
            tone="amber"
            icon={<Iconify icon="tabler:file-text" width={20} />}
            sx={{ height: 1 }}
          />
        </Grid>

        {hasData ? (
          <>
            <Grid xs={12} md={7} lg={8}>
              <AgeGroupVisits
                title="Visits by age group"
                subheader="Visitor distribution across age brackets"
                chart={ageChart}
                sx={{ height: 1 }}
              />
            </Grid>

            <Grid xs={12} md={5} lg={4}>
              <GenderSplit
                title="Gender split"
                subheader="Share of all detected visits"
                chart={genderChart}
                sx={{ height: 1 }}
              />
            </Grid>
          </>
        ) : (
          <Grid xs={12}>
            <Card
              sx={{
                p: { xs: 4, md: 6 },
                textAlign: 'center',
                background:
                  'radial-gradient(circle at 100% 0%, rgba(124, 92, 252, 0.16), transparent 42%), radial-gradient(circle at 0% 100%, rgba(240, 85, 155, 0.14), transparent 42%), radial-gradient(circle at 50% 120%, rgba(34, 199, 169, 0.12), transparent 40%), #FFFFFF',
              }}
            >
              <Box
                sx={{
                  width: 60,
                  height: 60,
                  mx: 'auto',
                  mb: 2.5,
                  display: 'grid',
                  placeItems: 'center',
                  borderRadius: '50%',
                  color: '#FFFFFF',
                  background: 'linear-gradient(135deg, #5428D8 0%, #7C5CFC 45%, #E34D97 100%)',
                  boxShadow: '0 14px 26px -12px rgba(84, 40, 216, 0.85)',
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
    </Box>
  );
}
