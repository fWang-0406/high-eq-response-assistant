## 1. 架构设计

```mermaid
graph TD
    A[用户浏览器] --> B[Next.js前端应用]
    B --> C[后端API服务]
    C --> D[Supabase数据库]
    C --> E[LLM API服务]
    C --> F[文件存储服务]

    subgraph "前端层"
        B
    end

    subgraph "后端服务层"
        C
        F
    end

    subgraph "数据层"
        D
    end

    subgraph "外部服务层"
        E
    end
```

## 2. 技术描述

- **前端**: Next.js@14 + TypeScript + Tailwind CSS
- **初始化工具**: create-next-app
- **后端**: Next.js API Routes + Supabase
- **数据库**: Supabase (PostgreSQL)
- **文件存储**: Supabase Storage
- **AI服务**: OpenAI GPT-4 API / Anthropic Claude API
- **状态管理**: React Context + Zustand
- **UI组件**: Headless UI + 自定义组件

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 首页，功能介绍和快速入口 |
| /upload | 上传页面，聊天记录和邮件内容输入 |
| /analysis | 分析页面，对话内容分析展示 |
| /generate | 回复生成页面，生成和选择回复方案 |
| /history | 历史记录页面，查看过往分析记录 |
| /api/auth/* | 认证相关API |
| /api/upload | 文件上传API |
| /api/analyze | 对话分析API |
| /api/generate | 回复生成API |
| /api/history | 历史记录API |

## 4. API定义

### 4.1 核心API

**文件上传**
```
POST /api/upload
```

请求参数：
| 参数名 | 参数类型 | 是否必需 | 描述 |
|--------|----------|----------|------|
| file | File | true | 聊天记录文件 |
| type | string | true | 文件类型（chat/email） |

响应：
| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| success | boolean | 上传状态 |
| content | string | 解析后的文本内容 |
| fileId | string | 文件ID |

**对话分析**
```
POST /api/analyze
```

请求参数：
| 参数名 | 参数类型 | 是否必需 | 描述 |
|--------|----------|----------|------|
| content | string | true | 对话内容 |
| relationship | object | true | 关系背景信息 |

响应：
| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| success | boolean | 分析状态 |
| analysis | object | 分析结果 |
| context | string | 情境分析 |
| psychology | string | 心理分析 |

**回复生成**
```
POST /api/generate
```

请求参数：
| 参数名 | 参数类型 | 是否必需 | 描述 |
|--------|----------|----------|------|
| analysis | object | true | 分析结果 |
| intent | string | true | 回复意图 |
| tone | string | true | 语气风格 |
| format | string | true | 输出格式 |

响应：
| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| success | boolean | 生成状态 |
| responses | array | 三个回复方案 |

## 5. 服务器架构图

```mermaid
graph TD
    A[客户端/前端] --> B[API路由层]
    B --> C[业务逻辑层]
    C --> D[数据访问层]
    D --> E[(Supabase数据库)]
    C --> F[LLM服务层]
    F --> G[OpenAI API]
    F --> H[Anthropic API]

    subgraph "Next.js服务端"
        B
        C
        D
        F
    end
```

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    USER ||--o{ ANALYSIS_SESSION : creates
    USER ||--o{ GENERATED_RESPONSE : saves
    ANALYSIS_SESSION ||--o{ GENERATED_RESPONSE : produces

    USER {
        uuid id PK
        string email
        string password_hash
        string name
        string plan
        timestamp created_at
        timestamp updated_at
    }

    ANALYSIS_SESSION {
        uuid id PK
        uuid user_id FK
        string content
        string relationship_type
        string intimacy_level
        string analysis_result
        timestamp created_at
    }

    GENERATED_RESPONSE {
        uuid id PK
        uuid session_id FK
        uuid user_id FK
        string response_text
        string style_type
        boolean is_favorited
        timestamp created_at
    }
```

### 6.2 数据定义语言

**用户表（users）**
```sql
-- 创建用户表
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    plan VARCHAR(20) DEFAULT 'free' CHECK (plan IN ('free', 'premium')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_plan ON users(plan);
```

**分析会话表（analysis_sessions）**
```sql
-- 创建分析会话表
CREATE TABLE analysis_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    relationship_type VARCHAR(50) NOT NULL,
    intimacy_level VARCHAR(20) NOT NULL,
    analysis_result JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_analysis_sessions_user_id ON analysis_sessions(user_id);
CREATE INDEX idx_analysis_sessions_created_at ON analysis_sessions(created_at DESC);
```

**生成回复表（generated_responses）**
```sql
-- 创建生成回复表
CREATE TABLE generated_responses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES analysis_sessions(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    response_text TEXT NOT NULL,
    style_type VARCHAR(50) NOT NULL,
    is_favorited BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_generated_responses_session_id ON generated_responses(session_id);
CREATE INDEX idx_generated_responses_user_id ON generated_responses(user_id);
CREATE INDEX idx_generated_responses_favorited ON generated_responses(is_favorited);
```

**权限设置**
```sql
-- 授予匿名用户基本读取权限
GRANT SELECT ON users TO anon;
GRANT SELECT ON analysis_sessions TO anon;
GRANT SELECT ON generated_responses TO anon;

-- 授予认证用户完整权限
GRANT ALL PRIVILEGES ON users TO authenticated;
GRANT ALL PRIVILEGES ON analysis_sessions TO authenticated;
GRANT ALL PRIVILEGES ON generated_responses TO authenticated;
```

## 7. 关键技术实现

### 7.1 LLM集成策略
- 使用OpenAI GPT-4进行对话内容分析
- 使用Anthropic Claude进行情感和心理分析
- 实现API降级机制，确保服务可用性
- 设置合理的token限制和成本控制

### 7.2 文件处理
- 支持TXT、CSV格式的聊天记录文件
- 实现文件内容解析和格式标准化
- 提供文本内容预览和编辑功能
- 确保文件上传的安全性和隐私保护

### 7.3 缓存策略
- 使用Supabase的缓存机制存储分析结果
- 实现用户级别的响应缓存
- 设置合理的缓存过期时间
- 支持手动刷新和重新分析