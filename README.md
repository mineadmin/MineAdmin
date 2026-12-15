# MineAdmin — Laravel for Rust 骨架

创建日期：2026-12-15（UTC）。本 `laravel-rust` 分支的仓库根目录现在就是 Rust 应用，不再以 `rust/` 子目录与默认 Hyperf 应用并存。

## 范围与历史

本次移除默认 Hyperf/PHP 应用、Composer 依赖、PHP 测试与工具配置、旧 Docker/部署配置及 PHP CI；不包含业务迁移，不表示原有接口、RBAC、数据库或前端已移植。`master` 不修改，原代码仍在 Git 历史中；可用 `git show 3c77232a:composer.json` 查看迁移前文件，或在独立 worktree 检出该提交追溯代码。

## 来源与许可

- 应用骨架：https://github.com/laravel/rust ，`v0.3.0`，固定提交 `fbfe5334914f8dcb3808d6ca4233a80dc5bbc2a2`。
- 框架：https://github.com/laravel/rust-framework 。骨架仍为 beta；固定骨架来源不代表传递依赖完全锁定。
- 根 `LICENSE` 是骨架的 MIT 许可（Laravel Holdings Inc.）；原项目 Apache-2.0 许可另存 `LICENSE-legacy-Apache-2.0` 供历史代码归属追溯。
- 未导入上游 `.git`、`.agents`、`AGENTS.md`、`CLAUDE.md`。README 和忽略规则适配本仓库；CI 增加 `laravel-rust` 分支触发。
- 上游没有 Cargo.lock，本环境未生成；首次成功解析依赖后应提交 Cargo.lock。

## 环境

需要 Rust >=1.99（edition 2024）、Git、满足 package.json 的 Node.js（例如 24.11+ 的 24.x）、独立开发 PostgreSQL。Cargo 还启用 Redis/SQS 功能，请审查服务配置。不要将原生产数据库用于骨架迁移。

## 安装和启动

命令从**仓库根目录**执行，不再 `cd rust`，也不使用 PHP/Composer 或旧容器命令：

```sh
cp .env.example .env
npm ci
```

配置 `.env` 中的 DATABASE_URL 并准备新开发数据库，然后：

```sh
cargo run -- key:generate
cargo run -- migrate
npm run dev
```

`npm run dev` 启动 Rust 服务、队列进程和 Vite。预期首页 http://127.0.0.1:8000，健康检查 `/up`。这些命令尚未实际运行验证。

```sh
npm run build
cargo run --release
```

以上仅为构建参考，不是部署方案；当前不提供替代 Docker/生产编排，也未执行发布。上线前另需服务配置、安全审查、监控及回滚方案，设置 APP_ENV=production、APP_DEBUG=false。

## 验证

根 `.github/workflows/ci.yml` 使用骨架的 Rust/前端检查，push 包含 `laravel-rust` 分支，PR 亦触发；没有远端 CI 通过证据。准备环境后执行：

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

另验证首页和 GET /up。当前缺少 cargo/rustc，未验证编译、测试、数据库迁移、启动冒烟或前端构建。静态检查不能替代运行验证。不得提交 `.env`、凭据、node_modules 或构建产物。
