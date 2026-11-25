#!/usr/bin/env node
// @feature F06

/**
 * gate-status.mjs
 *
 * 输出 E2E 测试技能族的 Gate B 状态（机器可读 JSON）。
 * 所有验证从共享状态内核派生，不得从目录存在或硬编码 implemented 推导。
 *
 * 用法:
 *   node scripts/gate-status.mjs [--json]
 *   node scripts/gate-status.mjs --service <help|default|author|review|repair|implement|execute> [--json]
 *   node scripts/gate-status.mjs --help | -h
 *
 * --service help   : 退出 0，输出完整 Gate 状态
 * --service 其他   : 退出非零（如未绑定），输出 fail-closed 结构化状态
 */

import { readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createTruthKernel } from './lib/truthfulness-kernel.mjs';
import { loadFindingManifest, stableBlocked } from './lib/finding-manifest.mjs';
import { diagnoseExternalRoots } from './lib/precondition-diagnostics.mjs';

const pluginRoot = join(import.meta.dirname, '..');
const args = process.argv.slice(2);

if (args.includes('--help') || args.includes('-h')) {
  console.log(`e2e-test Gate 状态与服务就绪度只读诊断 CLI

用法:
  node scripts/gate-status.mjs [--json]
  node scripts/gate-status.mjs --service <help|default|author|review|repair|implement|execute> [--json]
  node scripts/gate-status.mjs --help | -h

选项:
  --json               以机器可读 JSON 格式输出完整 Gate B 状态与实验性浏览器扩展状态
  --service <name>     检查单项服务或扩展状态（help 始终退出 0；未绑定服务退出非零并返回 NOT_ENABLED）
  --help, -h           输出本帮助说明并退出 0`);
  process.exit(0);
}

const jsonMode = args.includes('--json');
const serviceIdx = args.indexOf('--service');
const service = serviceIdx !== -1 ? args[serviceIdx + 1] : null;

// ─── 读取 package.json ───
const pkg = JSON.parse(readFileSync(join(pluginRoot, 'package.json'), 'utf8'));

// ─── 共享状态内核验证 ───
const kernel = createTruthKernel(pluginRoot);
const kernelStatus = await kernel.verify();
const findingCapability = loadFindingManifest(pluginRoot);
// 三个外部 root 前置条件显式诊断（轻量路径检查，不触发真实 conformance run），
// 供门禁区分"通过 / 诚实阻断（外部前置缺失）/ 失败"。
let installedRegistryRootForDiag = null;
try {
  installedRegistryRootForDiag = join(dirname(fileURLToPath(import.meta.resolve('agent-method-registry'))), '..');
} catch {
  installedRegistryRootForDiag = null;
}
const preconditions = diagnoseExternalRoots({
  env: process.env,
  resolvedPaths: { 'agent-method-registry': installedRegistryRootForDiag },
});
const implementationText = readFileSync(join(pluginRoot, 'family', 'implementation.yaml'), 'utf8');
const lifecycleMaturity = implementationText.match(/^\s*maturity:\s*(\S+)\s*$/m)?.[1] || 'unknown';
const stablePolicyViolation = lifecycleMaturity === 'stable' && stableBlocked(findingCapability.manifest);

// ─── 检查结构文件存在性（skills、schemas、references、fixtures）───
const KERNEL_SKILLS = ['e2e-test-help', 'e2e-test', 'e2e-test-author', 'e2e-test-review', 'e2e-test-repair'];
const EXTENSION_SKILLS = ['e2e-test-implement', 'e2e-test-execute'];
const ALL_FAMILY_SKILLS = [...KERNEL_SKILLS, ...EXTENSION_SKILLS];
const allSkillsPresent = ALL_FAMILY_SKILLS.every(s => {
  try { statSync(join(pluginRoot, 'skills', s, 'SKILL.md')); return true; } catch { return false; }
});

const requiredSchemas = ['inspection.json', 'candidate-assessment.json', 'matrix.json', 'proof-binding.json', 'stage-result.json', 'review-result.json', 'artifact-package-manifest.json', 'finding-capability-manifest.json', 'author-raw-input.json', 'preview-manifest.json', 'forward-trial-rubric.json', 'forward-trial-rubric-review.json', 'forward-reviewer-packet.json', 'method-forward-host-receipt.json', 'method-forward-trial-result.json', 'method-forward-qualification.json'];
const allSchemasPresent = requiredSchemas.every(s => {
  try { statSync(join(pluginRoot, 'schemas', s)); return true; } catch { return false; }
});

const requiredReferences = ['methodology.md', 'candidate-assessment.md', 'matrix-model.md', 'findings-catalog.md', 'proof-reconciliation.md', 'forward-trial-rubric.md'];
const allReferencesPresent = requiredReferences.every(r => {
  try { statSync(join(pluginRoot, 'references', r)); return true; } catch { return false; }
});

let fixtureStatus = 'missing';
try { statSync(join(pluginRoot, 'fixtures')); fixtureStatus = 'present'; } catch {}

// ─── 确定服务状态（从内核派生，非硬编码）───
function deriveServiceStatus(serviceName) {
  if (serviceName === 'help') {
    return { status: 'available', maturity: 'stable', behavior: 'read-only-diagnostic' };
  }
  if (serviceName === 'implement' || serviceName === 'execute') {
    return {
      status: 'fail-closed',
      maturity: 'experimental',
      extensionId: `artifact.e2e-test.browser.${serviceName}`,
      requires: 'ExtensionBinding',
      reason: 'NOT_ENABLED',
      message: '实验性浏览器扩展默认 NOT_ENABLED，需在目标项目中配置显式 ExtensionBinding 后经 browser-extension-runner.mjs 调用。',
    };
  }
  if (kernelStatus.familyEnablement.status !== 'enabled') {
    return { status: 'fail-closed', maturity: 'stable', reason: 'NOT_ENABLED', message: 'provider 已安装但未启用。请通过项目显式 binding 启用。使用 e2e-test-help 查看状态。' };
  }
  return { status: 'available', maturity: 'stable', behavior: 'registry-bound' };
}

// Gate passed: 所有基础结构存在 + conformance 通过 + behavior qualification 合格
const gatePassed = allSkillsPresent && allSchemasPresent && allReferencesPresent
  && kernelStatus.providerInstallation.status === 'consistent'
  && fixtureStatus === 'present'
  && !stablePolicyViolation
  && kernelStatus.conformance.status === 'pass'
  && kernelStatus.qualification.status === 'qualified';

// ─── 构造服务响应 ───
const SERVICE_KEY_MAP = {
  help: 'e2e-test-help',
  default: 'e2e-test',
  author: 'e2e-test-author',
  review: 'e2e-test-review',
  repair: 'e2e-test-repair',
  implement: 'e2e-test-implement',
  execute: 'e2e-test-execute',
};
const serviceResponses = {};
for (const [shortName, fullKey] of Object.entries(SERVICE_KEY_MAP)) {
  serviceResponses[shortName] = { key: fullKey, ...deriveServiceStatus(shortName) };
}

// ─── --service 模式 ───
if (service) {
  if (!serviceResponses[service]) {
    console.error(`Unknown service: ${service}. Valid: help, default, author, review, repair, implement, execute`);
    process.exit(1);
  }

  const response = { service, ...serviceResponses[service] };
  if (jsonMode) {
    console.log(JSON.stringify(response, null, 2));
  } else {
    console.log(`服务名称：${response.service || service}`);
    console.log(`当前状态：${response.status}`);
    if (response.reason) console.log(`阻断原因：${response.reason}`);
    if (response.message) console.log(`处理建议：${response.message}`);
  }

  if (service !== 'help') {
    process.exit(response.status === 'available' ? 0 : 1);
  }
  process.exit(0);
}

// ─── 默认模式：输出完整 Gate B 状态 ───
const status = {
  version: pkg.version,
  gate: 'B',
  gatePassed,
  implementation: {
    descriptor: kernelStatus.providerInstallation.status === 'consistent' ? 'present' : 'inconsistent',
    path: 'family/implementation.yaml',
    id: kernelStatus.implementation?.id ?? 'unknown',
    version: kernelStatus.implementation?.version ?? pkg.version,
    bundleObserved: kernelStatus.providerInstallation.bundleObserved,
    bundleMatch: kernelStatus.providerInstallation.bundleMatch,
  },
  skills: Object.fromEntries(
    ALL_FAMILY_SKILLS.map(s => {
      let st = 'missing';
      try { statSync(join(pluginRoot, 'skills', s, 'SKILL.md')); st = 'present'; } catch {}
      return [s, st];
    })
  ),
  extensions: {
    'e2e-test-implement': serviceResponses.implement,
    'e2e-test-execute': serviceResponses.execute,
  },
  adapters: Object.fromEntries(
    ['codex', 'claude'].map(h => {
      let st = 'missing';
      try { statSync(join(pluginRoot, 'adapters', h, 'skills', 'e2e-test-help', 'SKILL.md')); st = 'present'; } catch {}
      return [h, st];
    })
  ),
  schemas: Object.fromEntries(
    requiredSchemas.map(s => {
      let st = 'missing';
      try { statSync(join(pluginRoot, 'schemas', s)); st = 'present'; } catch {}
      return [s, st];
    })
  ),
  references: Object.fromEntries(
    requiredReferences.map(r => {
      let st = 'missing';
      try { statSync(join(pluginRoot, 'references', r)); st = 'present'; } catch {}
      return [r, st];
    })
  ),
  fixtures: fixtureStatus,
  services: Object.fromEntries(
    Object.entries(serviceResponses).map(([k, v]) => [v.key, v])
  ),
  defaultEnabled: kernelStatus.familyEnablement.status === 'enabled',
  registry: {
    bound: kernelStatus.familyEnablement.status === 'enabled',
    binding: null,
  },
  contracts: {
    artifact: {
      id: kernelStatus.contracts.artifact.id,
      revisionDigest: kernelStatus.contracts.artifact.revisionDigest,
      status: kernelStatus.contracts.artifact.revisionDigest ? 'qualified-snapshot' : 'unavailable',
    },
    familyApi: kernelStatus.contracts.familyApi
      ? {
          id: kernelStatus.contracts.familyApi.id,
          revisionDigest: kernelStatus.contracts.familyApi.revisionDigest,
          status: 'registered',
        }
      : { id: null, revisionDigest: null, status: 'unavailable' },
  },
  conformance: {
    deterministic: kernelStatus.conformance.status,
    attestation: kernelStatus.conformance.attestation,
    behaviorQualification: kernelStatus.qualification.status,
    operationalQualification: kernelStatus.qualifications.operational.status,
    methodForwardQualification: kernelStatus.qualifications.methodForward.status,
    methodForwardPendingMarkers: kernelStatus.qualifications.methodForward.pendingMarkers,
    releaseArtifactCertification: kernelStatus.qualifications.releaseArtifact,
    // 不输出已解析绝对路径（输出路径安全合同：help/gate 输出不得含本机路径）；
    // 诊断以 root × envVar × 解析来源 × 状态 表达，路径细节见 conformance-runner 输出。
    preconditions: preconditions.roots.map(({ root, envVar, resolutionSource, status }) => ({ root, envVar, resolutionSource, status })),
    preconditionBlocked: kernelStatus.conformance.status !== 'pass' && !preconditions.allPresent,
  },
  findingCapabilities: {
    digest: findingCapability.digest,
    implemented: [...findingCapability.rules.values()].filter(item => item.status !== 'planned').map(item => item.rule),
    planned: [...findingCapability.rules.values()].filter(item => item.status === 'planned').map(item => item.rule),
    stableBlocked: stableBlocked(findingCapability.manifest),
    lifecycleMaturity,
    policyViolation: stablePolicyViolation,
  },
};

if (jsonMode) {
  console.log(JSON.stringify(status, null, 2));
} else {
  console.log(`e2e-test 专业技能族 v${status.version}（Gate ${status.gate} 状态报告）`);
  console.log(`Gate B 基础门禁通过：${status.gatePassed ? '是' : '否'}`);
  console.log();
  console.log(`制品契约（Artifact Contract）：${status.contracts.artifact.id}`);
  console.log(`  修订摘要：${status.contracts.artifact.revisionDigest}`);
  console.log(`技能族 API（Family API）：${status.contracts.familyApi.id}`);
  console.log(`  修订摘要：${status.contracts.familyApi.revisionDigest}`);
  console.log();
  console.log('技能文件状态：');
  for (const [name, s] of Object.entries(status.skills)) {
    console.log(`  ${name}：${s}`);
  }
  console.log();
  console.log('服务与扩展可用状态：');
  for (const [name, svc] of Object.entries(status.services)) {
    const detail = svc.behavior || (svc.maturity === 'experimental' ? `experimental, 需 ${svc.requires}` : svc.maturity);
    console.log(`  ${name}：${svc.status}${detail ? `（${detail}）` : ''}`);
  }
  console.log();
  console.log(`默认启用状态：${status.defaultEnabled}`);
  console.log(`注册表已绑定：${status.registry.bound}`);
  console.log(`确定性符合性：${status.conformance.deterministic}${status.conformance.preconditionBlocked ? '（诚实阻断：缺少外部协同仓库前置环境变量）' : ''}`);
  for (const p of status.conformance.preconditions) {
    console.log(`  ${p.status === 'present' ? '✓' : '⊘'} ${p.root}：${p.status} [${p.resolutionSource}]`);
  }
  console.log(`双宿主操作资格（operationalQualification）：${status.conformance.operationalQualification}`);
  console.log(`方法前向资格（methodForwardQualification）：${status.conformance.methodForwardQualification}`);
  console.log(`发布制品认证（releaseArtifactCertification）：${status.conformance.releaseArtifactCertification}`);
}
