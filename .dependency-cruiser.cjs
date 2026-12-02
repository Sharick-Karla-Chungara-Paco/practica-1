module.exports = {
  forbidden: [
    {
      name: 'domain-must-stay-independent',
      severity: 'error',
      from: { path: '^src/domain(?:/|$)' },
      to: { pathNot: '^src/domain(?:/|$)' },
    },
    {
      name: 'application-may-only-use-the-core',
      severity: 'error',
      from: { path: '^src/application(?:/|$)' },
      to: { pathNot: '^src/(?:domain|application)(?:/|$)' },
    },
  ],
};
