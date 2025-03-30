let instances = process.env.PROCESS_COUNT ?? 4;

if (['bot', 'cron'].includes(process.env.LAUNCH_MODE)) {
  instances = 1;
}

module.exports = [
  {
    script: './dist/src/main.js',
    instances,
    autorestart: false,
  },
];
