import { Helmet } from 'react-helmet-async';

import { AppView } from 'src/sections/overview/view';

export default function AppPage() {
  return (
    <>
      <Helmet>
        <title>DemogAlx | Dashboard</title>
        <meta
          name="description"
          content="DemogAlx real-time age and gender analytics dashboard"
        />
      </Helmet>

      <AppView />
    </>
  );
}
