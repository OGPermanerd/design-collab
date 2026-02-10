#!/usr/bin/env node
// design-collab generator — config-driven design collaboration file generator
// Usage: node generate.js --config <path> [--check] [--dry-run]

const fs = require('node:fs');
const path = require('node:path');

// --- CLI parsing ---

const args = process.argv.slice(2);
let configPath = './design-collab.json';
let checkOnly = false;
let dryRun = false;

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--config' && args[i + 1]) {
    configPath = args[++i];
  } else if (args[i] === '--check') {
    checkOnly = true;
  } else if (args[i] === '--dry-run') {
    dryRun = true;
  } else if (args[i] === '--help' || args[i] === '-h') {
    console.log(`Usage: node generate.js [options]

Options:
  --config <path>  Path to config JSON (default: ./design-collab.json)
  --check          Validate config only, don't generate
  --dry-run        Show what would be generated without writing files
  -h, --help       Show this help`);
    process.exit(0);
  }
}

// --- Load and validate config ---

const REQUIRED_FIELDS = {
  projectName: 'string',
  leadDevName: 'string',
  repoUrl: 'string',
  projectFolder: 'string',
  devServerPort: 'number',
  devServerStartCmd: 'string',
  dbStartCmd: 'string',
  dbSetupCmd: 'string',
  installCmd: 'string',
  healthCheckUrl: 'string',
  publicDir: 'string',
};

const OPTIONAL_FIELDS = {
  seedCmd: 'string',
  authCredentialKeys: 'array',
  contributors: 'array',
  designFiles: 'array',
  extraClaudeNotes: 'array',
};

function loadConfig(cfgPath) {
  const resolved = path.resolve(cfgPath);
  if (!fs.existsSync(resolved)) {
    console.error(`Error: Config file not found: ${resolved}`);
    process.exit(1);
  }
  try {
    return { config: JSON.parse(fs.readFileSync(resolved, 'utf-8')), configDir: path.dirname(resolved) };
  } catch (e) {
    console.error(`Error: Invalid JSON in ${resolved}: ${e.message}`);
    process.exit(1);
  }
}

function validateConfig(config) {
  const errors = [];
  for (const [field, type] of Object.entries(REQUIRED_FIELDS)) {
    if (config[field] === undefined || config[field] === null) {
      errors.push(`Missing required field: ${field}`);
    } else if (type === 'string' && typeof config[field] !== 'string') {
      errors.push(`Field "${field}" must be a string, got ${typeof config[field]}`);
    } else if (type === 'number' && typeof config[field] !== 'number') {
      errors.push(`Field "${field}" must be a number, got ${typeof config[field]}`);
    }
  }
  for (const [field, type] of Object.entries(OPTIONAL_FIELDS)) {
    if (config[field] !== undefined && config[field] !== null) {
      if (type === 'array' && !Array.isArray(config[field])) {
        errors.push(`Field "${field}" must be an array, got ${typeof config[field]}`);
      } else if (type === 'string' && typeof config[field] !== 'string') {
        errors.push(`Field "${field}" must be a string, got ${typeof config[field]}`);
      }
    }
  }
  if (config.contributors) {
    for (let i = 0; i < config.contributors.length; i++) {
      const c = config.contributors[i];
      if (!c.name) errors.push(`contributors[${i}] missing "name"`);
    }
  }
  if (config.designFiles) {
    for (let i = 0; i < config.designFiles.length; i++) {
      const f = config.designFiles[i];
      if (!f.path) errors.push(`designFiles[${i}] missing "path"`);
      if (!f.description) errors.push(`designFiles[${i}] missing "description"`);
    }
  }
  return errors;
}

// --- Template loading ---

function loadTemplate(templateDir, name) {
  const p = path.join(templateDir, name);
  if (!fs.existsSync(p)) {
    console.error(`Error: Template not found: ${p}`);
    process.exit(1);
  }
  return fs.readFileSync(p, 'utf-8');
}

// --- Placeholder substitution ---

function buildPlaceholders(config) {
  return {
    '{{PROJECT_NAME}}': config.projectName,
    '{{LEAD_DEV_NAME}}': config.leadDevName,
    '{{REPO_URL}}': config.repoUrl,
    '{{PROJECT_FOLDER}}': config.projectFolder,
    '{{DEV_SERVER_PORT}}': String(config.devServerPort),
    '{{DEV_SERVER_START_CMD}}': config.devServerStartCmd,
    '{{DB_START_CMD}}': config.dbStartCmd,
    '{{DB_SETUP_CMD}}': config.dbSetupCmd,
    '{{INSTALL_CMD}}': config.installCmd,
    '{{PUBLIC_DIR}}': config.publicDir,
    '{{HEALTH_CHECK_URL}}': config.healthCheckUrl,
    '{{SEED_CMD}}': config.seedCmd || '',
  };
}

function replacePlaceholders(text, placeholders) {
  let result = text;
  for (const [key, value] of Object.entries(placeholders)) {
    result = result.split(key).join(value);
  }
  return result;
}

// --- Dynamic block generation ---

function buildDesignFilesBlock(config) {
  if (!config.designFiles || config.designFiles.length === 0) {
    return '- (no design files configured)';
  }
  return config.designFiles
    .map(f => `- \`${f.path}\` \u2014 ${f.description}`)
    .join('\n');
}

function buildCredentialStep(config) {
  if (!config.authCredentialKeys || config.authCredentialKeys.length === 0) {
    return `2. Ask the user for any required credentials (or say "ask ${config.leadDevName} for the credentials") and fill them in`;
  }
  const keys = config.authCredentialKeys.join(' and ');
  return `2. Ask the user for their ${keys} (or say "ask ${config.leadDevName} for the ${config.authCredentialKeys.length > 1 ? 'credentials' : 'credential'}") and fill them in`;
}

function buildSeedStep(config) {
  if (!config.seedCmd) {
    return '7. Seed the database with sample data if a seed script exists';
  }
  return `7. Seed the database with sample data so pages look realistic: \`${config.seedCmd}\` (if the script exists, otherwise skip \u2014 the app works without data, pages will just be empty)`;
}

function buildExtraNotesBlock(config) {
  if (!config.extraClaudeNotes || config.extraClaudeNotes.length === 0) {
    return '';
  }
  return config.extraClaudeNotes.map(note => `- ${note}`).join('\n');
}

function applyDynamicBlocks(text, config) {
  let result = text;
  result = result.replace('{{DESIGN_FILES_BLOCK}}', buildDesignFilesBlock(config));
  result = result.replace('{{CREDENTIAL_STEP}}', buildCredentialStep(config));
  result = result.replace('{{SEED_STEP}}', buildSeedStep(config));

  const extraNotes = buildExtraNotesBlock(config);
  if (extraNotes) {
    result = result.replace('{{EXTRA_NOTES}}', extraNotes);
    // If no placeholder, append extra notes after key design files
    if (!result.includes(extraNotes) && extraNotes) {
      result = result.trimEnd() + '\n' + extraNotes + '\n';
    }
  } else {
    result = result.replace('{{EXTRA_NOTES}}', '');
  }

  return result;
}

// --- CLAUDE.md injection ---

const BEGIN_MARKER = '<!-- BEGIN design-collab -->';
const END_MARKER = '<!-- END design-collab -->';
const GENERATED_HEADER = '<!-- Generated by design-collab. Do not edit manually. -->';

function injectIntoClaude(claudePath, section) {
  if (!fs.existsSync(claudePath)) {
    console.error(`Error: CLAUDE.md not found at ${claudePath}`);
    process.exit(1);
  }
  const content = fs.readFileSync(claudePath, 'utf-8');
  const beginIdx = content.indexOf(BEGIN_MARKER);
  const endIdx = content.indexOf(END_MARKER);

  const injection = `${BEGIN_MARKER}\n${GENERATED_HEADER}\n${section.trim()}\n${END_MARKER}`;

  if (beginIdx !== -1 && endIdx !== -1) {
    // Replace between markers
    return content.substring(0, beginIdx) + injection + content.substring(endIdx + END_MARKER.length);
  } else {
    // Append markers + content
    return content.trimEnd() + '\n\n' + injection + '\n';
  }
}

// --- Setup script variable replacement ---

function generateSetupScript(template, config) {
  const replacements = [
    [/^PROJECT_NAME="[^"]*"/m, `PROJECT_NAME="${config.projectName}"`],
    [/^REPO_URL="[^"]*"/m, `REPO_URL="${config.repoUrl}"`],
    [/^PROJ_DIR="[^"]*"/m, `PROJ_DIR="$HOME/${config.projectFolder}"`],
    [/^DB_START_CMD="[^"]*"/m, `DB_START_CMD="${config.dbStartCmd}"`],
    [/^DB_SETUP_CMD="[^"]*"/m, `DB_SETUP_CMD="${config.dbSetupCmd}"`],
    [/^INSTALL_CMD="[^"]*"/m, `INSTALL_CMD="${config.installCmd}"`],
    [/^DEV_SERVER_START_CMD="[^"]*"/m, `DEV_SERVER_START_CMD="${config.devServerStartCmd}"`],
    [/^DEV_SERVER_PORT=\d+/m, `DEV_SERVER_PORT=${config.devServerPort}`],
  ];
  let result = template;
  for (const [pattern, replacement] of replacements) {
    result = result.replace(pattern, replacement);
  }
  return result;
}

// --- Scaffold creation ---

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    return true;
  }
  return false;
}

function scaffoldIfMissing(filePath, content) {
  if (!fs.existsSync(filePath)) {
    ensureDir(path.dirname(filePath));
    fs.writeFileSync(filePath, content, 'utf-8');
    return true;
  }
  return false;
}

// --- Main ---

function main() {
  const { config, configDir } = loadConfig(configPath);
  const errors = validateConfig(config);

  if (errors.length > 0) {
    console.error('Config validation errors:');
    errors.forEach(e => console.error(`  - ${e}`));
    process.exit(1);
  }

  if (checkOnly) {
    console.log('Config is valid');
    console.log(`  Project: ${config.projectName}`);
    console.log(`  Contributors: ${(config.contributors || []).map(c => c.name).join(', ') || '(none)'}`);
    console.log(`  Design files: ${(config.designFiles || []).length}`);
    process.exit(0);
  }

  const toolDir = path.dirname(path.resolve(__filename));
  const templateDir = path.join(toolDir, 'templates');
  const placeholders = buildPlaceholders(config);

  // Load templates
  const claudeSection = loadTemplate(templateDir, 'CLAUDE-SECTION.md');
  const onboardingTpl = loadTemplate(templateDir, 'onboarding.md');
  const contributorSetupTpl = loadTemplate(templateDir, 'contributor-setup.md');
  const setupScriptTpl = loadTemplate(path.join(toolDir, 'scripts'), 'contributor-setup.sh');
  const feedbackLogTpl = loadTemplate(templateDir, 'feedback-log.md');

  // Phase 1: Simple placeholder substitution
  let claudeOut = replacePlaceholders(claudeSection, placeholders);
  let onboardingOut = replacePlaceholders(onboardingTpl, placeholders);
  let contributorSetupOut = replacePlaceholders(contributorSetupTpl, placeholders);

  // Phase 2: Dynamic blocks (CLAUDE section only)
  claudeOut = applyDynamicBlocks(claudeOut, config);

  // Setup script: regex-replace shell variables
  let setupScriptOut = generateSetupScript(setupScriptTpl, config);

  // Add generated header to markdown outputs
  const header = GENERATED_HEADER + '\n';

  // Build output plan
  const claudeMdPath = path.join(configDir, 'CLAUDE.md');
  const outputs = [];

  // 1. CLAUDE.md injection
  outputs.push({
    path: claudeMdPath,
    description: 'CLAUDE.md (inject between markers)',
    action: () => {
      const result = injectIntoClaude(claudeMdPath, claudeOut);
      fs.writeFileSync(claudeMdPath, result, 'utf-8');
    },
  });

  // 2. Per-contributor onboarding
  const contributors = config.contributors || [];
  for (const contributor of contributors) {
    const name = contributor.name.toLowerCase();
    const personalPlaceholders = { '{{CONTRIBUTOR_NAME}}': contributor.name };
    let personalOnboarding = replacePlaceholders(onboardingOut, personalPlaceholders);
    personalOnboarding = header + personalOnboarding;

    const outPath = path.join(configDir, 'docs', 'design-collab', `${name}-onboarding.md`);
    outputs.push({
      path: outPath,
      description: `Onboarding doc for ${contributor.name}`,
      action: () => {
        ensureDir(path.dirname(outPath));
        fs.writeFileSync(outPath, personalOnboarding, 'utf-8');
      },
    });
  }

  // 3. Contributor setup guide
  const setupGuidePath = path.join(configDir, 'docs', 'design-collab', 'contributor-setup.md');
  outputs.push({
    path: setupGuidePath,
    description: 'Contributor setup guide',
    action: () => {
      ensureDir(path.dirname(setupGuidePath));
      fs.writeFileSync(setupGuidePath, header + contributorSetupOut, 'utf-8');
    },
  });

  // 4. Setup script
  const setupScriptPath = path.join(configDir, 'scripts', 'contributor-setup.sh');
  outputs.push({
    path: setupScriptPath,
    description: 'Contributor setup script',
    action: () => {
      ensureDir(path.dirname(setupScriptPath));
      fs.writeFileSync(setupScriptPath, setupScriptOut, { mode: 0o755 });
    },
  });

  // 5. Scaffold: feedback-log.md (only if missing)
  const feedbackLogPath = path.join(configDir, 'docs', 'feedback-log.md');
  outputs.push({
    path: feedbackLogPath,
    description: 'Feedback log (scaffold only)',
    action: () => scaffoldIfMissing(feedbackLogPath, feedbackLogTpl),
    scaffoldOnly: true,
  });

  // 6. Scaffold: proposals directories
  const proposalsDir = path.join(configDir, 'docs', 'proposals');
  const feedbackAssetsDir = path.join(configDir, 'docs', 'proposals', 'assets', 'feedback');
  outputs.push({
    path: proposalsDir,
    description: 'Proposals directory (scaffold only)',
    action: () => {
      ensureDir(proposalsDir);
      ensureDir(feedbackAssetsDir);
      scaffoldIfMissing(path.join(feedbackAssetsDir, '.gitkeep'), '');
    },
    scaffoldOnly: true,
  });

  if (dryRun) {
    console.log('Dry run — would generate:');
    for (const output of outputs) {
      const suffix = output.scaffoldOnly ? ' (only if missing)' : '';
      console.log(`  ${path.relative(configDir, output.path)}${suffix}`);
    }
    process.exit(0);
  }

  // Execute
  for (const output of outputs) {
    output.action();
    const rel = path.relative(configDir, output.path);
    const verb = output.scaffoldOnly ? 'scaffolded' : 'generated';
    console.log(`  ${verb}: ${rel}`);
  }

  console.log(`\nDone. Generated files for ${config.projectName}.`);
}

main();
