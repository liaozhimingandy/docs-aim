import { defineConfig } from 'vitepress'
import { withMermaid } from 'vitepress-plugin-mermaid'

// AIM 内部技术文档中心：以“开发人员要做什么”组织导航，参考腾讯云 IM 文档的信息架构，
// 但内容只写 AIM 自身的实现与约定（不复制第三方产品文档）。
export default withMermaid(
  defineConfig({
    lang: 'zh-CN',
    // GitHub Pages 项目站点地址为 https://<user>.github.io/docs-aim/，因此站点根路径必须是 /docs-aim/
    base: '/docs-aim/',
    title: 'AIM 技术文档',
    description: 'AIM 即时通讯系统内部技术文档中心：架构、服务端、SDK、API 协议、客户端、数据库、部署运维',
    srcExclude: ['**/README.md', '**/node_modules/**'],
    cleanUrls: true,
    // 自动同步区里存在的本机开发地址（如 http://localhost:13000/index）不算死链。
// 注意：不能用 VitePress 内置的 'localhostLinks'，它只识别 //localhost 协议相对写法。
    ignoreDeadLinks: [/^https?:\/\/localhost[:/]/, /^https?:\/\/127\.0\.0\.1[:/]/],
    lastUpdated: false,
    head: [
      ['meta', { name: 'robots', content: 'noindex, nofollow' }],
      ['meta', { name: 'viewport', content: 'width=device-width,initial-scale=1' }],
    ],
    markdown: {
      lineNumbers: true,
      config(md) {
        // 文档内表格较多，默认样式即可；此处保留扩展点
        md.set({ breaks: false })
      },
    },
    themeConfig: {
      outline: { level: [2, 3], label: '本页目录' },
      docFooter: { prev: '上一篇', next: '下一篇' },
      returnToTopLabel: '回到顶部',
      sidebarMenuLabel: '目录',
      darkModeSwitchLabel: '深浅色',
      lastUpdated: { text: '最后更新' },
      search: {
        provider: 'local',
        options: {
          translations: {
            button: { buttonText: '搜索文档', buttonAriaLabel: '搜索文档' },
            modal: {
              noResultsText: '没有找到结果',
              resetButtonTitle: '清除条件',
              footer: {
                selectText: '选择',
                navigateText: '切换',
                closeText: '关闭',
              },
            },
          },
        },
      },
      nav: [
        { text: '指南', link: '/introduction/overview' },
        { text: '系统架构', link: '/architecture/system-overview' },
        { text: '服务端', link: '/server/overview' },
        { text: 'SDK', link: '/sdk/overview' },
        { text: 'API 协议', link: '/api/overview' },
        { text: '客户端', link: '/clients/' },
        { text: '数据库', link: '/database/overview' },
        { text: '部署运维', link: '/deployment/overview' },
        { text: '开发规范', link: '/development/' },
        { text: '技术决策', link: '/adr/' },
        { text: '质量报告', link: '/quality/im-reliability-overview' },
        { text: '历史审计', link: '/audit/' },
      ],
      sidebar: {
        '/introduction/': [
          {
            text: '指南',
            items: [
              { text: '文档中心首页', link: '/' },
              { text: 'AIM 项目概览', link: '/introduction/overview' },
              { text: '术语表', link: '/introduction/terminology' },
              { text: '仓库与代码入口', link: '/introduction/repositories' },
              { text: '新成员快速上手', link: '/introduction/quick-start' },
              { text: '文档维护与来源追踪', link: '/introduction/doc-maintenance' },
            ],
          },
        ],
        '/architecture/': [
          {
            text: '系统架构',
            items: [
              { text: '架构总览', link: '/architecture/system-overview' },
              { text: '部署拓扑', link: '/architecture/system-topology' },
              { text: '服务边界', link: '/architecture/service-boundaries' },
              { text: '消息与数据流', link: '/architecture/data-flow' },
              { text: '认证与身份', link: '/architecture/authentication' },
              { text: '消息与实时通道', link: '/architecture/message-architecture' },
              { text: 'RTC 音视频', link: '/architecture/rtc-architecture' },
              { text: '存储架构', link: '/architecture/storage-architecture' },
              { text: '官方账号平台', link: '/architecture/official-account' },
              { text: '阅后即焚', link: '/architecture/ephemeral-message' },
              { text: '安全架构', link: '/architecture/security' },
            ],
          },
        ],
        '/server/': [
          {
            text: '服务端',
            items: [
              { text: '概览', link: '/server/overview' },
              { text: '服务端架构', link: '/server/architecture' },
              { text: '工程结构', link: '/server/project-structure' },
              { text: '服务目录', link: '/server/services' },
              { text: '配置项', link: '/server/configuration' },
              { text: '数据库与迁移', link: '/server/database' },
              { text: '缓存与 Redis', link: '/server/cache' },
              { text: '消息链路', link: '/server/messaging' },
              { text: '认证与安全', link: '/server/security' },
              { text: '测试', link: '/server/testing' },
              { text: '故障排查', link: '/server/troubleshooting' },
              { text: '原始文档（自动同步）', link: '/server/reference/' },
            ],
          },
        ],
        '/sdk/': [
          {
            text: 'SDK Core',
            items: [
              { text: '概览', link: '/sdk/overview' },
              { text: 'SDK 架构', link: '/sdk/architecture' },
              { text: 'API 参考（165 方法）', link: '/sdk/api-reference' },
              { text: '跨平台 API 对照', link: '/sdk/platforms' },
              { text: '统一协议方法', link: '/sdk/unified-api' },
              { text: '初始化与登录', link: '/sdk/initialization' },
              { text: '事件监听', link: '/sdk/event-listeners' },
              { text: '消息与会话', link: '/sdk/message' },
              { text: '好友与群组', link: '/sdk/friends-groups' },
              { text: '文件与表情', link: '/sdk/files-stickers' },
              { text: 'RTC 与官方账号', link: '/sdk/rtc-official-account' },
              { text: '本地存储', link: '/sdk/local-storage' },
              { text: '错误处理与并发', link: '/sdk/error-handling' },
              { text: '构建与产物', link: '/sdk/build' },
              { text: '原始文档（自动同步）', link: '/sdk/reference/' },
            ],
          },
        ],
        '/api/': [
          {
            text: 'API 协议',
            items: [
              { text: '接口总览', link: '/api/overview' },
              { text: '认证与鉴权', link: '/api/authentication' },
              { text: 'REST 接口', link: '/api/rest/' },
              { text: 'WebSocket 协议', link: '/api/websocket/' },
              { text: 'WebSocket 与 SDK 事件大全', link: '/api/websocket/events' },
              { text: '事件目录', link: '/api/events' },
              { text: '错误码', link: '/api/errors' },
              { text: 'OpenAPI 规范', link: '/api/openapi/' },
            ],
          },
          {
            text: 'REST 接口手册（257 条）',
            collapsed: false,
            items: [
              { text: '模块入口', link: '/api/rest/' },
              { text: '路由总表', link: '/api/rest/route-table' },
              { text: '认证与登录', link: '/api/rest/auth' },
              { text: '用户', link: '/api/rest/user' },
              { text: '好友与黑名单', link: '/api/rest/friend' },
              { text: '群组', link: '/api/rest/group' },
              { text: '会话', link: '/api/rest/conversation' },
              { text: '消息', link: '/api/rest/message' },
              { text: '消息 Reaction', link: '/api/rest/message-reaction' },
              { text: '阅后即焚', link: '/api/rest/ephemeral-message' },
              { text: '文件与对象存储', link: '/api/rest/file' },
              { text: 'RTC', link: '/api/rest/rtc' },
              { text: '官方账号', link: '/api/rest/official-account' },
              { text: '表情与贴纸', link: '/api/rest/sticker' },
              { text: '邀请与二维码', link: '/api/rest/qr' },
              { text: '其他接口', link: '/api/rest/other' },
            ],
          },
          {
            text: '旧版汇总文档',
            collapsed: true,
            items: [
              { text: '核心 REST 汇总', link: '/api/rest/core' },
              { text: '官方账号 / RTC / 贴纸汇总', link: '/api/rest/official-rtc-sticker' },
            ],
          },
        ],
        '/examples/': [
          {
            text: '完整业务 Demo',
            items: [
              { text: 'Demo 索引', link: '/examples/' },
              { text: '登录与初始化', link: '/examples/login' },
              { text: '好友聊天', link: '/examples/friend-chat' },
              { text: '群聊', link: '/examples/group-chat' },
              { text: '消息增强', link: '/examples/message-enhancements' },
              { text: '文件与媒体', link: '/examples/file-media' },
              { text: 'RTC 通话', link: '/examples/rtc-call' },
              { text: '官方账号', link: '/examples/official-account' },
              { text: '表情与贴纸', link: '/examples/sticker' },
              { text: '多端同步与重连', link: '/examples/multi-device-sync' },
            ],
          },
        ],
        '/clients/': [
          {
            text: '客户端',
            items: [
              { text: '客户端总览', link: '/clients/' },
              { text: '跨平台功能矩阵', link: '/clients/compatibility-matrix' },
              {
                text: 'Android',
                collapsed: false,
                items: [
                  { text: '集成指南', link: '/clients/android/' },
                  { text: '设计系统与交互', link: '/clients/android/design-system' },
                  { text: '原始文档（自动同步）', link: '/clients/android/reference/' },
                ],
              },
              {
                text: 'iOS',
                collapsed: false,
                items: [
                  { text: '集成指南', link: '/clients/ios/' },
                  { text: '与 Android 的功能对齐', link: '/clients/ios/parity' },
                  { text: '原始文档（自动同步）', link: '/clients/ios/reference/' },
                ],
              },
              {
                text: 'Web',
                collapsed: false,
                items: [
                  { text: '集成指南', link: '/clients/web/' },
                  { text: '原始文档（自动同步）', link: '/clients/web/reference/' },
                ],
              },
            ],
          },
        ],
        '/database/': [
          {
            text: '数据库',
            items: [
              { text: '概览', link: '/database/overview' },
              { text: '服务端表结构', link: '/database/schema' },
              { text: '服务端表字典', link: '/database/data-dictionary' },
              { text: '客户端 SQLite', link: '/database/client-sqlite' },
              { text: '迁移与版本', link: '/database/migrations' },
            ],
          },
        ],
        '/integration/': [
          {
            text: '第三方集成',
            items: [
              { text: '集成总览', link: '/integration/' },
              { text: 'Logto / OIDC', link: '/integration/logto' },
              { text: 'LiveKit', link: '/integration/livekit' },
              { text: 'RustFS 对象存储', link: '/integration/rustfs' },
              { text: 'PostgreSQL', link: '/integration/postgresql' },
              { text: 'Redis', link: '/integration/redis' },
              { text: 'Kafka', link: '/integration/kafka' },
              { text: '推送与通知', link: '/integration/push' },
              { text: 'TLS 与证书', link: '/integration/tls' },
            ],
          },
        ],
        '/deployment/': [
          {
            text: '部署',
            items: [
              { text: '部署总览', link: '/deployment/overview' },
              { text: '环境与配置', link: '/deployment/environment' },
              { text: 'Docker 与 Compose', link: '/deployment/docker' },
              { text: 'Nginx 统一入口', link: '/deployment/nginx' },
              { text: '域名与端口', link: '/deployment/domains' },
              { text: '网络与 RTC', link: '/deployment/network' },
              { text: '生产环境', link: '/deployment/production' },
              { text: '升级与回滚', link: '/deployment/upgrade' },
              { text: '文档站点部署', link: '/deployment/docs-site' },
            ],
          },
          {
            text: '运维',
            items: [
              { text: '运维总览', link: '/operations/' },
              { text: '监控与告警', link: '/operations/monitoring' },
              { text: '日志', link: '/operations/logging' },
              { text: '故障排查', link: '/operations/troubleshooting' },
              { text: '备份与恢复', link: '/operations/backup' },
            ],
          },
        ],
        '/development/': [
          {
            text: '开发规范',
            items: [
              { text: '开发环境', link: '/development/' },
              { text: '编码与文档规范', link: '/development/coding-standards' },
              { text: 'Git 工作流', link: '/development/git-workflow' },
              { text: '测试', link: '/development/testing' },
              { text: '构建', link: '/development/build' },
              { text: 'CI/CD', link: '/development/ci-cd' },
            ],
          },
          {
            text: '版本与发布',
            items: [
              { text: '版本策略', link: '/release/' },
              { text: '兼容性', link: '/release/compatibility' },
              { text: '发布流程', link: '/release/release-process' },
            ],
          },
        ],
        '/adr/': [
          {
            text: '技术决策（ADR）',
            items: [
              { text: '索引', link: '/adr/' },
              { text: 'ADR-0001 Go SDK Core 产物', link: '/adr/decisions/ADR-0001-go-sdk-core-artifacts' },
              { text: 'ADR-0002 账户中心身份映射', link: '/adr/decisions/ADR-0002-account-center-identity-mapping' },
              { text: 'ADR-0003 Postgres/Redis 环境隔离', link: '/adr/decisions/ADR-0003-postgres-redis-env-isolation' },
              { text: 'ADR-0004 RustFS 对象存储', link: '/adr/decisions/ADR-0004-rustfs-object-storage' },
              { text: 'ADR-0005 Nginx 入口与端口', link: '/adr/decisions/ADR-0005-nginx-entry-and-ports' },
              { text: 'ADR-0006 官方账号与阅后即焚', link: '/adr/decisions/ADR-0006-official-account-and-ephemeral' },
            ],
          },
        ],
        '/quality/': [
          {
            text: 'IM 可靠性审计与质量报告',
            items: [
              { text: '可靠性审计总览', link: '/quality/im-reliability-overview' },
              { text: '消息生命周期与模块状态', link: '/quality/im-message-lifecycle' },
              { text: '代码质量与安全审计', link: '/quality/im-code-audit' },
              { text: '多轮可靠性测试报告', link: '/quality/im-reliability-test-report' },
              { text: '弱网与故障注入报告', link: '/quality/im-chaos-test-report' },
              { text: '多设备同步测试报告', link: '/quality/im-multi-device-test-report' },
              { text: '跨平台功能对照矩阵', link: '/quality/im-cross-platform-matrix' },
              { text: '已知问题清单', link: '/quality/im-known-issues' },
              { text: '回归测试指南', link: '/quality/im-regression-test-guide' },
            ],
          },
        ],
        '/audit/': [
          {
            text: '审计与质量',
            items: [
              { text: '索引与使用说明', link: '/audit/' },
              { text: '质量报告（当前）', link: '/audit/quality/' },
              { text: '历史审计报告', link: '/audit/historical/' },
            ],
          },
        ],
        '/faq/': [{ text: '常见问题', items: [{ text: 'FAQ', link: '/faq/' }] }],
      },
      socialLinks: [],
      footer: {
        message: 'AIM 内部技术文档 · 仅供内部使用',
        copyright: '内容以当前代码与已执行验证为准',
      },
      editLink: undefined,
    },
    vite: {
      optimizeDeps: { include: ['mermaid'] },
    },
  }),
)