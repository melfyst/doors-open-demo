// Adds to app.json. On GitHub Pages the app lives at /doors-open-demo, so the build
// sets EXPO_BASE_URL; locally it is empty and the app runs at the root as usual.
module.exports = ({ config }) => ({
  ...config,
  experiments: {
    ...config.experiments,
    ...(process.env.EXPO_BASE_URL ? { baseUrl: process.env.EXPO_BASE_URL } : {}),
  },
});
