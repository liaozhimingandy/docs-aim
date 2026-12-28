# 文档归集清单

> 本文件由 `scripts/collect-docs.mjs` 生成，记录每份源文档的真实来源、目标位置与处理结果。
> 状态含义：COPIED = 已归集；SKIPPED = 目标已有人工维护版本，未覆盖；MISSING = 源文件已不存在。

- 生成时间：2026-12-28T07:38:57.433Z
- 归集文件数：131，跳过：0
- 源仓库根目录：
  - `docs` → `D:\temp\im\docs`（HEAD UNKNOWN）
  - `aim-server` → `D:\temp\im\workspace\aim-server`（HEAD ee8dafa）
  - `aim-sdk-core` → `D:\temp\im\workspace\aim-core-sdk`（HEAD 975f9d7）
  - `chat` → `D:\temp\im\chat`（HEAD 8e2d2e6）
  - `chat-ios` → `D:\temp\im\chat-ios`（HEAD 8065090）
  - `audit` → `D:\temp\im\audit`（HEAD UNKNOWN）
  - `reports-code` → `D:\temp\im\AIM_v27.1.0-beta_code_quality_reports`（HEAD UNKNOWN）
  - `reports-quality` → `D:\temp\im\AIM_v27.1.0-beta_quality_reports`（HEAD UNKNOWN）
  - `reports-official` → `D:\temp\im\AIM_v27.1.0-beta_official_account_reports`（HEAD UNKNOWN）
  - `reports-team` → `D:\temp\im\AIM_v27.1.0-beta_team_account_reports`（HEAD UNKNOWN）

| 来源仓库 | 原始路径 | 目标路径 | 结果 | 备注 |
| --- | --- | --- | --- | --- |
| docs | `PROJECT_OVERVIEW.md` | `docs\introduction\overview.md` | COPIED |  |
| docs | `PRODUCT_OVERVIEW.md` | `docs\introduction\product-status.md` | COPIED |  |
| docs | `architecture\SYSTEM_ARCHITECTURE.md` | `docs\architecture\system-overview.md` | COPIED |  |
| docs | `architecture\SERVICE_BOUNDARIES.md` | `docs\architecture\service-boundaries.md` | COPIED |  |
| docs | `architecture\DATA_FLOW.md` | `docs\architecture\data-flow.md` | COPIED |  |
| docs | `architecture\AUTHENTICATION_ARCHITECTURE.md` | `docs\architecture\authentication.md` | COPIED |  |
| docs | `architecture\MESSAGE_AND_REALTIME_ARCHITECTURE.md` | `docs\architecture\message-architecture.md` | COPIED |  |
| docs | `architecture\RTC_ARCHITECTURE.md` | `docs\architecture\rtc-architecture.md` | COPIED |  |
| docs | `architecture\STORAGE_ARCHITECTURE.md` | `docs\architecture\storage-architecture.md` | COPIED |  |
| docs | `architecture\OFFICIAL_ACCOUNT_AND_EPHEMERAL_ARCHITECTURE.md` | `docs\architecture\official-account.md` | COPIED |  |
| docs | `architecture\OFFICIAL_ACCOUNT_AND_EPHEMERAL_ARCHITECTURE.md` | `docs\architecture\ephemeral-message.md` | COPIED |  |
| docs | `architecture\DATA_FLOW.md` | `docs\architecture\business-flows.md` | COPIED |  |
| docs | `security\SECURITY_ARCHITECTURE.md` | `docs\architecture\security.md` | COPIED |  |
| docs | `architecture\adr\ADR-0001-go-sdk-core-artifacts.md` | `docs\adr\decisions\ADR-0001-go-sdk-core-artifacts.md` | COPIED |  |
| docs | `architecture\adr\ADR-0002-account-center-identity-mapping.md` | `docs\adr\decisions\ADR-0002-account-center-identity-mapping.md` | COPIED |  |
| docs | `architecture\adr\ADR-0003-postgres-redis-env-isolation.md` | `docs\adr\decisions\ADR-0003-postgres-redis-env-isolation.md` | COPIED |  |
| docs | `architecture\adr\ADR-0004-rustfs-object-storage.md` | `docs\adr\decisions\ADR-0004-rustfs-object-storage.md` | COPIED |  |
| docs | `architecture\adr\ADR-0005-nginx-entry-and-ports.md` | `docs\adr\decisions\ADR-0005-nginx-entry-and-ports.md` | COPIED |  |
| docs | `architecture\adr\ADR-0006-official-account-and-ephemeral.md` | `docs\adr\decisions\ADR-0006-official-account-and-ephemeral.md` | COPIED |  |
| docs | `api\API_OVERVIEW.md` | `docs\api\overview.md` | COPIED |  |
| docs | `api\REST_API_CORE.md` | `docs\api\rest\core.md` | COPIED |  |
| docs | `api\REST_API_OFFICIAL_RTC_STICKER.md` | `docs\api\rest\official-rtc-sticker.md` | COPIED |  |
| docs | `api\WEBSOCKET_PROTOCOL.md` | `docs\api\websocket\protocol.md` | COPIED |  |
| docs | `api\EVENT_CATALOG.md` | `docs\api\events.md` | COPIED |  |
| docs | `api\ERROR_CODES.md` | `docs\api\errors.md` | COPIED |  |
| docs | `sdk\SDK_ARCHITECTURE.md` | `docs\sdk\architecture.md` | COPIED |  |
| docs | `sdk\SDK_API_REFERENCE.md` | `docs\sdk\api-reference.md` | COPIED |  |
| docs | `sdk\SDK_BUILD_ARTIFACTS.md` | `docs\sdk\build.md` | COPIED |  |
| docs | `clients\android\ANDROID_GUIDE.md` | `docs\clients\android\index.md` | COPIED |  |
| docs | `clients\ios\IOS_GUIDE.md` | `docs\clients\ios\index.md` | COPIED |  |
| docs | `clients\web\WEB_GUIDE.md` | `docs\clients\web\index.md` | COPIED |  |
| chat | `docs\DESIGN_SYSTEM.md` | `docs\clients\android\design-system.md` | COPIED |  |
| chat-ios | `docs\android-parity.md` | `docs\clients\ios\parity.md` | COPIED |  |
| docs | `database\DATABASE_SCHEMA.md` | `docs\database\schema.md` | COPIED |  |
| docs | `database\DATA_DICTIONARY.md` | `docs\database\relationships.md` | COPIED |  |
| docs | `database\SERVER_TABLE_DICTIONARY.md` | `docs\database\data-dictionary.md` | COPIED |  |
| docs | `database\CLIENT_SQLITE_SCHEMA.md` | `docs\database\client-sqlite.md` | COPIED |  |
| docs | `database\MIGRATION_GUIDE.md` | `docs\database\migrations.md` | COPIED |  |
| docs | `integration\THIRD_PARTY_INTEGRATIONS.md` | `docs\integration\index.md` | COPIED |  |
| docs | `deployment\DEPLOYMENT_OVERVIEW.md` | `docs\deployment\overview.md` | COPIED |  |
| docs | `deployment\COMPOSE_AND_INFRA.md` | `docs\deployment\docker.md` | COPIED |  |
| docs | `deployment\CONFIGURATION_REFERENCE.md` | `docs\deployment\environment.md` | COPIED |  |
| docs | `deployment\PORTS_DOMAINS_TLS.md` | `docs\deployment\domains.md` | COPIED |  |
| docs | `deployment\UPGRADE_AND_ROLLBACK.md` | `docs\deployment\upgrade.md` | COPIED |  |
| docs | `operations\OPERATIONS_AND_TROUBLESHOOTING.md` | `docs\operations\index.md` | COPIED |  |
| docs | `development\DEVELOPMENT_AND_BUILD.md` | `docs\development\build.md` | COPIED |  |
| docs | `development\CI_CD.md` | `docs\development\ci-cd.md` | COPIED |  |
| docs | `DOCUMENTATION_STANDARDS.md` | `docs\development\coding-standards.md` | COPIED |  |
| docs | `templates\DOCUMENT_TEMPLATES.md` | `docs\development\doc-templates.md` | COPIED |  |
| docs | `release\VERSIONING_AND_RELEASE.md` | `docs\release\index.md` | COPIED |  |
| aim-server | `docs\AIM_V1_COMPATIBILITY_MATRIX.md` | `docs\release\compatibility.md` | COPIED |  |
| docs | `audit\DOCUMENTATION_AUDIT_REPORT.md` | `docs\audit\quality\documentation-audit-report.md` | COPIED |  |
| docs | `audit\DOCUMENTATION_GAP_REGISTER.md` | `docs\audit\quality\documentation-gap-register.md` | COPIED |  |
| docs | `audit\DOCUMENTATION_IMPLEMENTATION_REPORT.md` | `docs\audit\quality\documentation-implementation-report.md` | COPIED |  |
| docs | `audit\DOCUMENTATION_VALIDATION_REPORT.md` | `docs\audit\quality\documentation-validation-report.md` | COPIED |  |
| docs | `openim-sdk-core-audit\00-overview.md` | `docs\audit\historical\openim-sdk-core-audit\00-overview.md` | COPIED |  |
| docs | `openim-sdk-core-audit\01-source-structure.md` | `docs\audit\historical\openim-sdk-core-audit\01-source-structure.md` | COPIED |  |
| docs | `openim-sdk-core-audit\02-module-dependencies.md` | `docs\audit\historical\openim-sdk-core-audit\02-module-dependencies.md` | COPIED |  |
| docs | `openim-sdk-core-audit\03-lifecycle.md` | `docs\audit\historical\openim-sdk-core-audit\03-lifecycle.md` | COPIED |  |
| docs | `openim-sdk-core-audit\04-network.md` | `docs\audit\historical\openim-sdk-core-audit\04-network.md` | COPIED |  |
| docs | `openim-sdk-core-audit\05-message.md` | `docs\audit\historical\openim-sdk-core-audit\05-message.md` | COPIED |  |
| docs | `openim-sdk-core-audit\06-conversation-contact-group.md` | `docs\audit\historical\openim-sdk-core-audit\06-conversation-contact-group.md` | COPIED |  |
| docs | `openim-sdk-core-audit\07-storage.md` | `docs\audit\historical\openim-sdk-core-audit\07-storage.md` | COPIED |  |
| docs | `openim-sdk-core-audit\08-event-system.md` | `docs\audit\historical\openim-sdk-core-audit\08-event-system.md` | COPIED |  |
| docs | `openim-sdk-core-audit\09-platform-support.md` | `docs\audit\historical\openim-sdk-core-audit\09-platform-support.md` | COPIED |  |
| docs | `openim-sdk-core-audit\10-server-integration.md` | `docs\audit\historical\openim-sdk-core-audit\10-server-integration.md` | COPIED |  |
| docs | `openim-sdk-core-audit\11-yourim-adaptation.md` | `docs\audit\historical\openim-sdk-core-audit\11-yourim-adaptation.md` | COPIED |  |
| docs | `openim-sdk-core-audit\12-risks-and-issues.md` | `docs\audit\historical\openim-sdk-core-audit\12-risks-and-issues.md` | COPIED |  |
| docs | `openim-sdk-core-audit\13-license-review.md` | `docs\audit\historical\openim-sdk-core-audit\13-license-review.md` | COPIED |  |
| audit | `AIM_ANDROID_AUDIT.md` | `docs\audit\historical\cross-repo\aim-android-audit.md` | COPIED |  |
| audit | `AIM_BUG_FIX_REPORT.md` | `docs\audit\historical\cross-repo\aim-bug-fix-report.md` | COPIED |  |
| audit | `AIM_BUG_FIX_ROUND2_REPORT.md` | `docs\audit\historical\cross-repo\aim-bug-fix-round2-report.md` | COPIED |  |
| audit | `AIM_CROSS_PLATFORM_TEST_REPORT.md` | `docs\audit\historical\cross-repo\aim-cross-platform-test-report.md` | COPIED |  |
| audit | `AIM_DATABASE_AUDIT.md` | `docs\audit\historical\cross-repo\aim-database-audit.md` | COPIED |  |
| audit | `AIM_FINAL_QUALITY_REPORT.md` | `docs\audit\historical\cross-repo\aim-final-quality-report.md` | COPIED |  |
| audit | `AIM_FULL_CODE_AUDIT.md` | `docs\audit\historical\cross-repo\aim-full-code-audit.md` | COPIED |  |
| audit | `AIM_IOS_AUDIT.md` | `docs\audit\historical\cross-repo\aim-ios-audit.md` | COPIED |  |
| audit | `AIM_PERFORMANCE_AUDIT.md` | `docs\audit\historical\cross-repo\aim-performance-audit.md` | COPIED |  |
| audit | `AIM_SDK_CORE_AUDIT.md` | `docs\audit\historical\cross-repo\aim-sdk-core-audit.md` | COPIED |  |
| audit | `AIM_SECURITY_AUDIT.md` | `docs\audit\historical\cross-repo\aim-security-audit.md` | COPIED |  |
| audit | `AIM_SERVER_AUDIT.md` | `docs\audit\historical\cross-repo\aim-server-audit.md` | COPIED |  |
| audit | `AIM_WEB_AUDIT.md` | `docs\audit\historical\cross-repo\aim-web-audit.md` | COPIED |  |
| reports-code | `AIM_ANDROID_CODE_AUDIT.md` | `docs\audit\historical\v27-code-quality\aim-android-code-audit.md` | COPIED |  |
| reports-code | `AIM_CODE_QUALITY_BASELINE.md` | `docs\audit\historical\v27-code-quality\aim-code-quality-baseline.md` | COPIED |  |
| reports-code | `AIM_CODE_QUALITY_FINAL_REPORT.md` | `docs\audit\historical\v27-code-quality\aim-code-quality-final-report.md` | COPIED |  |
| reports-code | `AIM_CODE_QUALITY_FIX_REPORT.md` | `docs\audit\historical\v27-code-quality\aim-code-quality-fix-report.md` | COPIED |  |
| reports-code | `AIM_CROSS_PLATFORM_CONSISTENCY_AUDIT.md` | `docs\audit\historical\v27-code-quality\aim-cross-platform-consistency-audit.md` | COPIED |  |
| reports-code | `AIM_DEPENDENCY_AUDIT.md` | `docs\audit\historical\v27-code-quality\aim-dependency-audit.md` | COPIED |  |
| reports-code | `AIM_IOS_CODE_AUDIT.md` | `docs\audit\historical\v27-code-quality\aim-ios-code-audit.md` | COPIED |  |
| reports-code | `AIM_SDK_CORE_CODE_AUDIT.md` | `docs\audit\historical\v27-code-quality\aim-sdk-core-code-audit.md` | COPIED |  |
| reports-code | `AIM_SECURITY_AUDIT.md` | `docs\audit\historical\v27-code-quality\aim-security-audit.md` | COPIED |  |
| reports-code | `AIM_SERVER_CODE_AUDIT.md` | `docs\audit\historical\v27-code-quality\aim-server-code-audit.md` | COPIED |  |
| reports-code | `AIM_TEST_QUALITY_AUDIT.md` | `docs\audit\historical\v27-code-quality\aim-test-quality-audit.md` | COPIED |  |
| reports-code | `AIM_WEB_CODE_AUDIT.md` | `docs\audit\historical\v27-code-quality\aim-web-code-audit.md` | COPIED |  |
| reports-quality | `AIM_ANDROID_QUALITY_AUDIT.md` | `docs\audit\historical\v27-quality\aim-android-quality-audit.md` | COPIED |  |
| reports-quality | `AIM_CODE_DEDUPLICATION_AND_REFACTOR_REPORT.md` | `docs\audit\historical\v27-quality\aim-code-deduplication-and-refactor-report.md` | COPIED |  |
| reports-quality | `AIM_DEPENDENCY_SECURITY_REPORT.md` | `docs\audit\historical\v27-quality\aim-dependency-security-report.md` | COPIED |  |
| reports-quality | `AIM_IOS_QUALITY_AUDIT.md` | `docs\audit\historical\v27-quality\aim-ios-quality-audit.md` | COPIED |  |
| reports-quality | `AIM_SDK_CORE_QUALITY_AUDIT.md` | `docs\audit\historical\v27-quality\aim-sdk-core-quality-audit.md` | COPIED |  |
| reports-quality | `AIM_SERVER_QUALITY_AUDIT.md` | `docs\audit\historical\v27-quality\aim-server-quality-audit.md` | COPIED |  |
| reports-quality | `AIM_V27_1_0_BETA_QUALITY_FINAL_REPORT.md` | `docs\audit\historical\v27-quality\aim-v27-1-0-beta-quality-final-report.md` | COPIED |  |
| reports-quality | `AIM_V27_1_0_BETA_RELEASE_READINESS.md` | `docs\audit\historical\v27-quality\aim-v27-1-0-beta-release-readiness.md` | COPIED |  |
| reports-quality | `AIM_V27_1_0_BETA_TEST_REPORT.md` | `docs\audit\historical\v27-quality\aim-v27-1-0-beta-test-report.md` | COPIED |  |
| reports-quality | `AIM_WEB_QUALITY_AUDIT.md` | `docs\audit\historical\v27-quality\aim-web-quality-audit.md` | COPIED |  |
| reports-official | `AIM_OFFICIAL_ACCOUNT_API.md` | `docs\audit\historical\official-account\aim-official-account-api.md` | COPIED |  |
| reports-official | `AIM_OFFICIAL_ACCOUNT_ARCHITECTURE_AUDIT.md` | `docs\audit\historical\official-account\aim-official-account-architecture-audit.md` | COPIED |  |
| reports-official | `AIM_OFFICIAL_ACCOUNT_DATABASE_DESIGN.md` | `docs\audit\historical\official-account\aim-official-account-database-design.md` | COPIED |  |
| reports-official | `AIM_OFFICIAL_ACCOUNT_DEPLOYMENT_NOTES.md` | `docs\audit\historical\official-account\aim-official-account-deployment-notes.md` | COPIED |  |
| reports-official | `AIM_OFFICIAL_ACCOUNT_E2E_REPORT.md` | `docs\audit\historical\official-account\aim-official-account-e2e-report.md` | COPIED |  |
| reports-official | `AIM_OFFICIAL_ACCOUNT_IMPLEMENTATION_REPORT.md` | `docs\audit\historical\official-account\aim-official-account-implementation-report.md` | COPIED |  |
| reports-official | `AIM_OFFICIAL_ACCOUNT_IOS_BUILD_REPORT.md` | `docs\audit\historical\official-account\aim-official-account-ios-build-report.md` | COPIED |  |
| reports-official | `AIM_OFFICIAL_ACCOUNT_P2_FINAL_REPORT.md` | `docs\audit\historical\official-account\aim-official-account-p2-final-report.md` | COPIED |  |
| reports-official | `AIM_OFFICIAL_ACCOUNT_P2_REAUDIT.md` | `docs\audit\historical\official-account\aim-official-account-p2-reaudit.md` | COPIED |  |
| reports-official | `AIM_OFFICIAL_ACCOUNT_PROTOCOL.md` | `docs\audit\historical\official-account\aim-official-account-protocol.md` | COPIED |  |
| reports-official | `AIM_OFFICIAL_ACCOUNT_PUSH_INTEGRATION.md` | `docs\audit\historical\official-account\aim-official-account-push-integration.md` | COPIED |  |
| reports-official | `AIM_OFFICIAL_ACCOUNT_SCHEDULER_REPORT.md` | `docs\audit\historical\official-account\aim-official-account-scheduler-report.md` | COPIED |  |
| reports-official | `AIM_OFFICIAL_ACCOUNT_SECURITY_AUDIT.md` | `docs\audit\historical\official-account\aim-official-account-security-audit.md` | COPIED |  |
| reports-official | `AIM_OFFICIAL_ACCOUNT_SECURITY_COMPLETION.md` | `docs\audit\historical\official-account\aim-official-account-security-completion.md` | COPIED |  |
| reports-official | `AIM_OFFICIAL_ACCOUNT_TEST_REPORT.md` | `docs\audit\historical\official-account\aim-official-account-test-report.md` | COPIED |  |
| reports-official | `AIM_OFFICIAL_ACCOUNT_VS_AIM_TEAM_AUDIT.md` | `docs\audit\historical\official-account\aim-official-account-vs-aim-team-audit.md` | COPIED |  |
| reports-team | `AIM_TEAM_ACCOUNT_ANDROID_IMPLEMENTATION.md` | `docs\audit\historical\team-account\aim-team-account-android-implementation.md` | COPIED |  |
| reports-team | `AIM_TEAM_ACCOUNT_ARCHITECTURE.md` | `docs\audit\historical\team-account\aim-team-account-architecture.md` | COPIED |  |
| reports-team | `AIM_TEAM_ACCOUNT_BASELINE_AUDIT.md` | `docs\audit\historical\team-account\aim-team-account-baseline-audit.md` | COPIED |  |
| reports-team | `AIM_TEAM_ACCOUNT_EVENT_PROTOCOL.md` | `docs\audit\historical\team-account\aim-team-account-event-protocol.md` | COPIED |  |
| reports-team | `AIM_TEAM_ACCOUNT_FINAL_REPORT.md` | `docs\audit\historical\team-account\aim-team-account-final-report.md` | COPIED |  |
| reports-team | `AIM_TEAM_ACCOUNT_IOS_IMPLEMENTATION.md` | `docs\audit\historical\team-account\aim-team-account-ios-implementation.md` | COPIED |  |
| reports-team | `AIM_TEAM_ACCOUNT_PUSH_IMPLEMENTATION.md` | `docs\audit\historical\team-account\aim-team-account-push-implementation.md` | COPIED |  |
| reports-team | `AIM_TEAM_ACCOUNT_SDK_IMPLEMENTATION.md` | `docs\audit\historical\team-account\aim-team-account-sdk-implementation.md` | COPIED |  |
| reports-team | `AIM_TEAM_ACCOUNT_SERVER_IMPLEMENTATION.md` | `docs\audit\historical\team-account\aim-team-account-server-implementation.md` | COPIED |  |
| reports-team | `AIM_TEAM_ACCOUNT_TEST_REPORT.md` | `docs\audit\historical\team-account\aim-team-account-test-report.md` | COPIED |  |
| reports-team | `AIM_TEAM_ACCOUNT_WEB_IMPLEMENTATION.md` | `docs\audit\historical\team-account\aim-team-account-web-implementation.md` | COPIED |  |
