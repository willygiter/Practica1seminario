/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'domain-must-not-depend-on-outer-layers',
      severity: 'error',
      comment: 'Domain entities and rules cannot import application, adapters, or infrastructure.',
      from: { path: '^src/domain' },
      to: { path: '^src/(application|adapters|infrastructure)' },
    },
    {
      name: 'domain-must-not-depend-on-node-builtins-or-packages',
      severity: 'error',
      comment: 'Domain must remain framework- and I/O-independent.',
      from: { path: '^src/domain' },
      to: { dependencyTypes: ['core', 'npm', 'npm-dev'] },
    },
    {
      name: 'application-must-not-depend-on-outer-layers',
      severity: 'error',
      comment: 'Application use cases cannot import adapters or infrastructure.',
      from: { path: '^src/application' },
      to: { path: '^src/(adapters|infrastructure)' },
    },
    {
      name: 'application-must-not-depend-on-node-builtins-or-packages',
      severity: 'error',
      comment: 'Application must remain framework- and I/O-independent.',
      from: { path: '^src/application' },
      to: { dependencyTypes: ['core', 'npm', 'npm-dev'] },
    },
    {
      name: 'adapters-must-not-depend-on-infrastructure',
      severity: 'error',
      comment: 'Interface adapters cannot import infrastructure or frameworks.',
      from: { path: '^src/adapters' },
      to: { path: '^src/infrastructure' },
    },
  ],
  options: {
    doNotFollow: {
      path: 'node_modules',
    },
  },
};
