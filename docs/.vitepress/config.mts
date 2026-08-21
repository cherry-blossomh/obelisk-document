import { defineConfig } from 'vitepress'

// https://vitepress.dev/reference/site-config
export default defineConfig({
  // 源目录配置 - 指向 src 目录
  srcDir: 'src',
  
  // GitHub Pages 项目页面部署的 base 配置
  base: '/obelisk-document/',
  
  title: "Obelisk Document",
  description: "Obelisk 技术文档系统",
  
  // 语言设置
  lang: 'zh-CN',
  
  themeConfig: {
    // Logo 配置 - 显示在导航栏左侧
    logo: { src: '/obelisk-logo.svg', width: 24, height: 24 },
    
    // 最后更新时间中文化配置
    lastUpdated: {
      text: '最后更新',
      formatOptions: {
        dateStyle: 'short',
        timeStyle: 'short'
      }
    },
    
    // 返回顶部按钮中文化
    returnToTopLabel: '返回顶部',
    
    // 其他中文化配置
    langMenuLabel: '多语言',
    sidebarMenuLabel: '菜单',
    darkModeSwitchLabel: '主题',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
    
    // https://vitepress.dev/reference/default-theme-config
    nav: [
      { text: '首页', link: '/' },
      { 
        text: '使用指南', 
        items: [
          { text: '指南概览', link: '/guide/' },
          { text: 'VitePress 简介', link: '/guide/what-is-vitepress' },
          { text: '快速开始', link: '/guide/getting-started' },
          { text: '路由', link: '/guide/routing/' },
          { text: 'Markdown 扩展', link: '/guide/markdown/' },
          { text: 'Vue 集成', link: '/guide/using-vue' },
          { text: '资源处理', link: '/guide/asset-handling' },
          { text: '数据加载', link: '/guide/data-loading' },
          { text: 'SSR 兼容性', link: '/guide/ssr-compat' },
          { text: '自定义主题', link: '/guide/custom-theme' },
          { text: '扩展主题', link: '/guide/extending-default-theme' },
          { text: '部署', link: '/guide/deploy' }
        ]
      },
      { 
        text: 'Spring Modulith', 
        items: [
          { text: '教程概览', link: '/spring-modulith/' },
          { text: '快速开始', link: '/spring-modulith/getting-started/' },
          { text: '基础概念', link: '/spring-modulith/fundamentals/' },
          { text: '事件机制', link: '/spring-modulith/events/' },
          { text: '测试验证', link: '/spring-modulith/testing/' },
          { text: '结构验证', link: '/spring-modulith/verification/' }
        ]
      },
      { text: 'API 参考', link: '/api/' },
      { text: '组件文档', link: '/components/' },
      { text: '示例', link: '/examples/' }
    ],

    // 目录标题中文化
    outline: {
      label: '本页目录'
    },

    // 页脚配置
    footer: {
      message: '基于 MIT 协议发布',
      copyright: 'Copyright © 2024 Obelisk Document'
    },

    // 编辑链接
    editLink: {
      pattern: 'https://github.com/cherry-blossomh/obelisk-document/edit/main/docs/:path',
      text: '在 GitHub 上编辑此页'
    },

    // 上一个/下一个页面导航
    docFooter: {
      prev: '上一页',
      next: '下一页'
    },

    // 搜索配置
    search: {
      provider: 'local'
    },

    sidebar: {
      '/guide/': [
        {
          text: '使用指南',
          items: [
            { text: '教程目录', link: '/guide/' },
            { text: 'VitePress 是什么？', link: '/guide/what-is-vitepress' },
            { text: '快速开始', link: '/guide/getting-started' },
            { text: '路由', link: '/guide/routing/' },
            { text: 'Markdown 扩展', link: '/guide/markdown/' },
            { text: '在 Markdown 中使用 Vue', link: '/guide/using-vue' },
            { text: '资源处理', link: '/guide/asset-handling' },
            { text: '构建时数据加载', link: '/guide/data-loading' },
            { text: 'SSR 兼容性', link: '/guide/ssr-compat' },
            { text: '自定义主题', link: '/guide/custom-theme' },
            { text: '扩展默认主题', link: '/guide/extending-default-theme' },
            { text: '部署', link: '/guide/deploy' }
          ]
        },
        {
          text: '站点配置',
          items: [
            { text: '站点配置', link: '/guide/configuration/site-config' },
            { text: '默认主题配置', link: '/guide/configuration/default-theme-config' }
          ]
        }
      ],
      '/api/': [
        {
          text: 'API 参考',
          items: [
            { text: 'API 参考', link: '/api/' },
            { text: '运行时 API', link: '/api/runtime-api' },
            { text: '内置组件', link: '/api/components' }
          ]
        }
      ],
      '/components/': [
        {
          text: '组件文档',
          items: [
            { text: '组件文档', link: '/components/' }
          ]
        }
      ],
      '/examples/': [
        {
          text: '示例',
          items: [
            { text: '示例', link: '/examples/' }
          ]
        }
      ],
      '/spring-modulith/': [
        {
          text: 'Spring Modulith 教程',
          items: [
            { text: '教程概览', link: '/spring-modulith/' },
            { text: '快速开始指南', link: '/spring-modulith/01-快速开始指南.md' },
            { text: '核心概念与架构', link: '/spring-modulith/02-核心概念与架构.md' },
            { text: '模块定义与配置', link: '/spring-modulith/03-模块定义与配置.md' },
            { text: '模块依赖管理', link: '/spring-modulith/04-模块依赖管理.md' },
            { text: '模块结构验证', link: '/spring-modulith/05-模块结构验证.md' },
            { text: '事件发布与消费', link: '/spring-modulith/06-事件发布与消费.md' },
            { text: '事务事件监听器', link: '/spring-modulith/07-事务事件监听器.md' },
            { text: '异步事件处理', link: '/spring-modulith/08-异步事件处理.md' },
            { text: '模块集成测试', link: '/spring-modulith/09-模块集成测试.md' },
            { text: '事件测试', link: '/spring-modulith/10-事件测试.md' },
            { text: '时间机器', link: '/spring-modulith/11-时间机器.md' },
            { text: '发件箱模式基础', link: '/spring-modulith/12-发件箱模式基础.md' },
            { text: 'Kafka 集成', link: '/spring-modulith/13-Kafka集成.md' },
            { text: 'JDBC 集成', link: '/spring-modulith/14-JDBC集成.md' },
            { text: 'Actuator 集成', link: '/spring-modulith/15-Actuator集成.md' },
            { text: 'Micrometer 指标', link: '/spring-modulith/16-Micrometer指标.md' },
            { text: '日志与追踪', link: '/spring-modulith/17-日志与追踪.md' },
            { text: '自定义模块排列', link: '/spring-modulith/18-自定义模块排列.md' },
            { text: '条件模块加载', link: '/spring-modulith/19-条件模块加载.md' },
            { text: '动态模块配置', link: '/spring-modulith/20-动态模块配置.md' },
            { text: '生产环境部署', link: '/spring-modulith/21-生产环境部署.md' },
            { text: '监控与告警', link: '/spring-modulith/22-监控与告警.md' },
            { text: '性能优化', link: '/spring-modulith/23-性能优化.md' },
            { text: '从 2.0 迁移到 2.1', link: '/spring-modulith/24-从2.0迁移到2.1.md' },
            { text: '从传统架构迁移', link: '/spring-modulith/25-从传统架构迁移.md' }
          ]
        },
        {
          text: '基础概念',
          items: [
            { text: '基础概念', link: '/spring-modulith/fundamentals/' }
          ]
        }
      ]
    }
  }
})