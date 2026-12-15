# MineAdmin Laravel for Rust 初始化

创建日期：2026-12-15（UTC）。在 `laravel-rust` 分支的 `rust/` 独立初始化官方应用骨架。根目录 PHP/Hyperf 业务、前端、配置、测试和许可证全部保留；不迁移业务、RBAC、现有数据库或既有前端，也不表示已完成兼容或生产适配。

## 固定来源与许可

- 应用骨架：https://github.com/laravel/rust
- 标签：`v0.3.0`；固定提交：`fbfe5334914f8dcb3808d6ca4233a80dc5bbc2a2`。
- 已通过 GitHub Git refs API 核验标签直接指向该 commit；导入按固定 SHA 下载的源码归档，而非浮动分支。
- 核心实现：https://github.com/laravel/rust-framework（本应用依赖它，不导入其核心源码）。
- 上游 `LICENSE.md` 保存为本目录 [LICENSE](LICENSE)，MIT，版权 Laravel Holdings Inc.；根 Apache-2.0 许可证不变。
- 不导入 `.git`、`.agents`、`AGENTS.md`、`CLAUDE.md`；本 README 为项目说明，`.gitignore` 追加环境文件变体保护，许可证仅规范文件末尾空行，其余文件保留上游原文。
- 官方安装指南明确处于 beta，1.0 前可能有不兼容变更。
- 上游没有 Cargo.lock，当前环境未能生成 Rust 依赖锁文件；骨架来源固定不代表传递依赖完全锁定或构建完全可复现。首次成功解析后应为应用提交 Cargo.lock。

## 环境与隔离

需要 Rust **>=1.99**（edition 2024）、Git，以及满足 package.json 的 Node.js（例如 24.11+ 的 24.x）。默认 PostgreSQL，Cargo 另启用 Redis/SQS 功能。请准备独立开发数据库，不连接现有业务或生产数据库。

本目录的 src、database、tests、React/Inertia 前端与 storage 独立于 PHP 栈。以下命令在仓库根目录进入 rust 后执行，不要使用根目录 PHP 的环境文件、Dockerfile 或 docker-compose.yml。

## 安装与启动

本目录已包含骨架，无须再次新建应用：

```sh
cd rust
cp .env.example .env
npm ci
```

编辑本地 `.env` 的 DATABASE_URL 等配置，随后：

```sh
cargo run -- key:generate
cargo run -- migrate
npm run dev
```

这些命令尚未在本环境运行验证。迁移只针对新开发库。npm run dev 启动 Rust 服务、队列进程和 Vite。默认首页 http://127.0.0.1:8000，健康检查 `/up`。

如果已独立安装官方 Laravel CLI，可使用 `laravel key:generate`、`laravel migrate`、`laravel dev`。CLI 安装和新应用命令 `laravel new example-app --rust` 见[官方安装指南](https://laravel.com/rust/docs/installation)。本次未执行远程安装脚本或 curl 管道执行。

生产构建参考（不代表部署验收通过）：

```sh
npm run build
cargo run --release
```

部署前必须设置 APP_ENV=production、APP_DEBUG=false，并审查密钥和服务配置。

## 验证与限制

初始化环境：Node.js v24.22.2、npm 11.19.1；**没有 rustc/cargo，Rust >=1.99 编译、格式检查、测试及运行冒烟均阻塞**。未安装全局工具链或大型前端依赖。轻量检查范围为 JSON/TOML 解析、package-lock 与 package.json 一致性、固定来源文件比对、Git whitespace 检查；不等于前端类型检查、格式检查或构建通过。

工具链和依赖准备后，独立测试应执行：

```sh
cargo fmt --check
cargo check
cargo clippy --all-targets -- -D warnings
cargo test
npm ci
npm run types:check
npm run check
npm run build
```

启动后另外验证首页和 GET /up 状态。数据库未准备前不能声称迁移或启动成功。不得提交 `.env`、凭据、node_modules 或编译产物。

上游 `.github/workflows/ci.yml` 嵌套在 rust 内，仅作为参考，不会作为根 GitHub Actions 工作流执行；本次没有宣称 CI 已接通。
