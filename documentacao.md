# Documentação do Projeto Lulu - Sistema de Gestão Financeira

## 1. Definição do Tema do Projeto

O **Lulu** é um sistema web de gestão financeira pessoal desenvolvido em PHP, JavaScript e MySQL. O projeto tem como objetivo fornecer uma plataforma intuitiva e segura para que usuários possam controlar suas finanças pessoais, incluindo controle de receitas, despesas, orçamentos e relatórios financeiros.

### Características Principais:
- **Interface Moderna**: Design responsivo com tema dark usando Tailwind CSS
- **Autenticação Segura**: Sistema de login com sessões PHP e validação de usuários
- **Gestão de Usuários**: Diferenciação entre usuários comuns e administradores
- **Arquitetura REST**: APIs RESTful para comunicação frontend-backend
- **Banco de Dados Relacional**: Estrutura MySQL otimizada com índices

## 2. Arquitetura Inicial: Tela e Fluxo de Login

### Arquitetura Geral
O sistema utiliza uma arquitetura **cliente-servidor** com separação clara entre frontend e backend:

```
┌─────────────────┐    HTTP/JSON    ┌─────────────────┐
│   Frontend      │◄──────────────►│   Backend       │
│   (HTML/CSS/JS) │                 │   (PHP/MySQL)  │
└─────────────────┘                 └─────────────────┘
```

### Fluxo de Login

1. **Página Inicial** (`index.html`):
   - Formulário de login com campos email/senha
   - Opção de cadastro de novo usuário
   - Recuperação de senha
   - Design responsivo com tema dark

2. **Processo de Autenticação**:
   ```
   Usuário → index.html → js/auth.js → api/auth.php → classes/Usuario.php → MySQL
   ```

3. **Fluxo de Estados**:
   - **Não autenticado**: Redirecionado para `index.html`
   - **Autenticado**: Redirecionado para `dashboard.html`
   - **Sessão expirada**: Logout automático

### Componentes da Tela de Login

#### Header
- Logo "LULU" com ícone de gráfico
- Gradiente emerald/teal
- Slogan "Gestão Financeira"

#### Formulário de Login
- Campo Email (obrigatório)
- Campo Senha (obrigatório)
- Botão "Entrar no Sistema"
- Links para cadastro e recuperação de senha

#### Formulário de Cadastro
- Campos: Nome, Email, Senha
- Validação de senha (mín. 6 caracteres)
- Tipo usuário padrão: 'usuario'

#### Recuperação de Senha
- Campo Email
- Geração de token reset
- Validade de 1 hora

## 3. Estrutura dos Arquivos do Sistema

```
lulu/
├── index.html              # Página inicial com formulários de login/cadastro
├── dashboard.html          # Dashboard principal do usuário
├── install.php             # Instalador do sistema
├── database.sql            # Script de criação do banco de dados
├── package.json            # Dependências Node.js
├── tailwind.config.js      # Configuração Tailwind CSS
├── postcss.config.js       # Configuração PostCSS
├── api/                    # APIs REST
│   ├── auth.php           # API de autenticação
│   └── usuarios.php       # API de gerenciamento de usuários
├── classes/                # Classes PHP (backend)
│   └── Usuario.php        # Classe de usuário
├── config/                 # Configurações
│   └── database.php       # Configuração da conexão MySQL
├── css/                    # Estilos
│   ├── output.css         # CSS compilado do Tailwind
│   └── styles.css         # Estilos customizados
└── js/                     # JavaScript (frontend)
    ├── auth.js            # Sistema de autenticação
    └── dashboard.js       # Sistema de dashboard
```

## 4. Lista Inicial de Requisitos

### Requisitos Funcionais

#### Autenticação e Autorização
- [x] Login com email e senha
- [x] Cadastro de novos usuários
- [x] Recuperação de senha via token
- [x] Controle de sessão
- [x] Diferenciação entre usuários e administradores
- [x] Logout seguro

#### Gerenciamento de Usuários (Admin)
- [x] Listar todos os usuários
- [x] Editar dados de usuários
- [x] Alterar senhas de usuários
- [x] Ativar/desativar usuários
- [x] Excluir usuários (soft delete)

#### Interface do Usuário
- [x] Dashboard responsivo
- [x] Tema dark moderno
- [x] Navegação intuitiva
- [x] Modais para edição
- [x] Sistema de alertas

### Requisitos Não Funcionais

#### Segurança
- [x] Hash de senhas com bcrypt
- [x] Validação de entrada de dados
- [x] Proteção contra SQL injection
- [x] Controle de acesso baseado em roles
- [x] Sessões seguras

#### Performance
- [x] Consultas otimizadas com índices
- [x] Estrutura de banco normalizada
- [x] Interface responsiva
- [x] Carregamento assíncrono

#### Usabilidade
- [x] Design intuitivo
- [x] Feedback visual das ações
- [x] Validação em tempo real
- [x] Mensagens de erro claras

## 5. Esquemas do Banco de Dados

### Tabela `usuarios`

```sql
CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    senha VARCHAR(255) NOT NULL,
    tipo_usuario ENUM('admin', 'usuario') DEFAULT 'usuario',
    data_cadastro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ultimo_login TIMESTAMP NULL,
    ativo BOOLEAN DEFAULT TRUE,
    token_reset VARCHAR(255) NULL,
    token_expires TIMESTAMP NULL
);
```

#### Campos:
- **id**: Chave primária auto-incremento
- **nome**: Nome completo do usuário (obrigatório)
- **email**: Email único (obrigatório, único)
- **senha**: Hash da senha (obrigatório)
- **tipo_usuario**: Tipo de usuário (admin/usuario)
- **data_cadastro**: Timestamp de criação
- **ultimo_login**: Timestamp do último acesso
- **ativo**: Status do usuário (booleano)
- **token_reset**: Token para recuperação de senha
- **token_expires**: Expiração do token

#### Índices:
- `idx_email` em `email`
- `idx_tipo_usuario` em `tipo_usuario`
- `idx_ativo` em `ativo`

### Tabela `sessoes` (Opcional)

```sql
CREATE TABLE sessoes (
    id VARCHAR(128) PRIMARY KEY,
    usuario_id INT,
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data_expiracao TIMESTAMP NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);
```

#### Campos:
- **id**: ID da sessão (chave primária)
- **usuario_id**: Referência ao usuário
- **data_criacao**: Quando a sessão foi criada
- **data_expiracao**: Quando a sessão expira
- **ip_address**: IP do usuário
- **user_agent**: User agent do navegador

### Usuário Administrador Padrão

```sql
INSERT INTO usuarios (nome, email, senha, tipo_usuario)
VALUES ('Administrador', 'admin@lulu.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin')
```

- **Email**: admin@lulu.com
- **Senha**: password (hash bcrypt)

## 6. Tecnologias Utilizadas

### Frontend
- **HTML5**: Estrutura das páginas
- **Tailwind CSS**: Framework CSS para styling
- **JavaScript (ES6+)**: Lógica do cliente
- **Font Awesome**: Ícones

### Backend
- **PHP 7.4+**: Linguagem server-side
- **MySQL 5.7+**: Banco de dados relacional
- **PDO**: Extensão para acesso ao banco

### Ferramentas de Desenvolvimento
- **Composer**: Gerenciamento de dependências PHP
- **npm**: Gerenciamento de dependências Node.js
- **PostCSS**: Processamento CSS
- **Tailwind CLI**: Compilação CSS

## 7. Instalação e Configuração

### Pré-requisitos
- Servidor web (Apache/Nginx)
- PHP 7.4 ou superior
- MySQL 5.7 ou superior
- Node.js e npm

### Passos de Instalação

1. **Clonar/Configurar o projeto**:
   ```bash
   # Projeto já está no diretório c:/xampp/htdocs/lulu
   ```

2. **Configurar banco de dados**:
   - Executar `database.sql` no MySQL
   - Verificar configurações em `config/database.php`

3. **Instalar dependências**:
   ```bash
   npm install
   ```

4. **Compilar CSS**:
   ```bash
   npx tailwindcss -i ./css/styles.css -o ./css/output.css --watch
   ```

5. **Acessar o sistema**:
   - URL: `http://localhost/lulu/install.php`
   - Usuário admin: admin@lulu.com / password

## 8. Funcionalidades em Desenvolvimento

### Planejadas para Implementação
- Controle de Receitas
- Controle de Despesas
- Análise de Gastos por Categoria
- Orçamento Mensal
- Relatórios Financeiros Detalhados
- Gráficos e Visualizações
- Exportação de Dados
- Backup Automático

## 9. Considerações de Segurança

### Implementadas
- Hash de senhas com `password_hash()`
- Prepared statements para prevenir SQL injection
- Validação de entrada de dados
- Controle de sessão PHP
- Proteção CSRF básica
- Sanitização de dados

### Recomendações Futuras
- Implementar HTTPS
- Adicionar rate limiting
- Logs de segurança
- Two-factor authentication
- Encriptação de dados sensíveis

## 10. Próximos Passos

1. **Desenvolvimento das funcionalidades financeiras**:
   - Criar tabelas para receitas, despesas e categorias
   - Implementar APIs para CRUD financeiro
   - Desenvolver interface de dashboard financeiro

2. **Melhorias na UX/UI**:
   - Adicionar gráficos com Chart.js
   - Implementar notificações push
   - Melhorar responsividade mobile

3. **Otimização e Escalabilidade**:
   - Implementar cache
   - Otimizar consultas SQL
   - Adicionar testes automatizados

## Semana 2 - Desenvolvimento da Tela de Login e Conexão Inicial
**Data limite**: 11/11/2025

### Criação da Tela de Login

A tela de login foi implementada baseada no wireframe inicial definido na Semana 1. Utilizando HTML5, Tailwind CSS e JavaScript, foi criado o arquivo `index.html` com:

- **Formulário de Login**: Campos para email e senha com validação em tempo real
- **Formulário de Cadastro**: Modal para registro de novos usuários
- **Recuperação de Senha**: Funcionalidade básica para envio de token de reset
- **Design Responsivo**: Layout adaptável para dispositivos móveis e desktop

**Código Principal** (`index.html`):
```html
<!-- Formulário de login com validações -->
<form id="loginForm" class="space-y-4">
  <div>
    <label for="email" class="block text-sm font-medium text-gray-300">Email</label>
    <input type="email" id="email" name="email" required class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500">
  </div>
  <div>
    <label for="senha" class="block text-sm font-medium text-gray-300">Senha</label>
    <input type="password" id="senha" name="senha" required class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500">
  </div>
  <button type="submit" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-md transition duration-200">Entrar no Sistema</button>
</form>
```

### Validação Front-end

Implementada validação JavaScript no arquivo `js/auth.js` para:
- **Validação de Email**: Regex para formato válido
- **Validação de Senha**: Mínimo 6 caracteres
- **Feedback Visual**: Mensagens de erro em tempo real
- **Prevenção de Submissão**: Bloqueio de formulários inválidos

**Exemplo de Validação** (`js/auth.js`):
```javascript
function validarEmail(email) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

function validarFormulario() {
  const email = document.getElementById('email').value;
  const senha = document.getElementById('senha').value;
  
  if (!validarEmail(email)) {
    mostrarErro('Email inválido');
    return false;
  }
  
  if (senha.length < 6) {
    mostrarErro('Senha deve ter pelo menos 6 caracteres');
    return false;
  }
  
  return true;
}
```

### Conexão Inicial com Banco de Dados

Estabelecida conexão básica com MySQL através do arquivo `config/database.php`:
- **Configuração PDO**: Conexão segura com prepared statements
- **Testes Funcionais**: Verificação de conectividade e execução de queries simples
- **Tratamento de Erros**: Logs de conexão e mensagens de debug

**Configuração da Conexão** (`config/database.php`):
```php
<?php
$host = 'localhost';
$dbname = 'lulu';
$username = 'root';
$password = '';

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
} catch(PDOException $e) {
    die("Erro de conexão: " . $e->getMessage());
}
?>
```

### Entregável: PDF Semana 2

**Conteúdo do PDF:**
- **Código Comentado**: Arquivos `index.html`, `js/auth.js`, `config/database.php` com explicações linha a linha
- **Capturas de Tela**: 
  - Tela de login em desktop e mobile
  - Formulários de cadastro e recuperação de senha
  - Mensagens de validação
- **Explicação da Conexão MySQL**: 
  - Configuração do XAMPP
  - Uso de PDO para segurança
  - Estrutura de queries preparadas
- **Dificuldades Encontradas**:
  - Configuração inicial do ambiente XAMPP
  - Erros de conexão com banco de dados
  - Validações JavaScript cross-browser
  - Integração entre frontend e backend

---

## Semana 3 - Implementação da Autenticação e Controle de Sessões
**Data limite**: 17/11/2025

### Implementação da Autenticação

Sistema completo de autenticação implementado com:
- **Classe Usuario** (`classes/Usuario.php`): Métodos para login, registro e validação
- **API de Autenticação** (`api/auth.php`): Endpoints REST para autenticação
- **Hash de Senhas**: Uso de `password_hash()` e `password_verify()`
- **Validação de Dados**: Sanitização e verificação de entrada

**Classe Usuario** (`classes/Usuario.php`):
```php
class Usuario {
    private $pdo;
    
    public function __construct($pdo) {
        $this->pdo = $pdo;
    }
    
    public function login($email, $senha) {
        $stmt = $this->pdo->prepare("SELECT * FROM usuarios WHERE email = ? AND ativo = 1");
        $stmt->execute([$email]);
        $usuario = $stmt->fetch();
        
        if ($usuario && password_verify($senha, $usuario['senha'])) {
            $_SESSION['usuario_id'] = $usuario['id'];
            $_SESSION['usuario_nome'] = $usuario['nome'];
            $_SESSION['usuario_tipo'] = $usuario['tipo_usuario'];
            return true;
        }
        return false;
    }
}
```

### Proteção de Páginas

Implementado sistema de proteção baseado em sessões:
- **Middleware de Autenticação**: Verificação de sessão em todas as páginas protegidas
- **Redirecionamento Automático**: Usuários não autenticados redirecionados para login
- **Controle de Acesso**: Diferenciação entre usuários comuns e administradores

**Proteção de Páginas** (`dashboard.html`):
```javascript
// Verificação de autenticação no carregamento da página
document.addEventListener('DOMContentLoaded', function() {
    verificarAutenticacao();
});

function verificarAutenticacao() {
    fetch('/api/auth.php?action=check')
        .then(response => response.json())
        .then(data => {
            if (!data.authenticated) {
                window.location.href = 'index.html';
            }
        });
}
```

### Evolução da Interface do Usuário

Dashboard aprimorado com:
- **Layout Responsivo**: Grid adaptável com Tailwind CSS
- **Componentes Interativos**: Modais para edição de dados
- **Sistema de Alertas**: Notificações visuais para ações do usuário
- **Navegação Intuitiva**: Menu lateral com links para funcionalidades

### Início do Controle de Sessões

Sistema básico de gerenciamento de sessões:
- **Configuração PHP**: `session_start()` e configurações de segurança
- **Timeout de Sessão**: Expiração automática após inatividade
- **Logout Seguro**: Destruição completa da sessão

**Configuração de Sessões**:
```php
// Configurações de segurança da sessão
ini_set('session.cookie_httponly', 1);
ini_set('session.cookie_secure', 1); // Para HTTPS
ini_set('session.use_only_cookies', 1);
session_start();

// Timeout de 30 minutos
if (isset($_SESSION['LAST_ACTIVITY']) && (time() - $_SESSION['LAST_ACTIVITY'] > 1800)) {
    session_unset();
    session_destroy();
}
$_SESSION['LAST_ACTIVITY'] = time();
```

### Entregável: PDF Semana 3

**Conteúdo do PDF:**
- **Código de Autenticação**: `classes/Usuario.php`, `api/auth.php` comentados
- **Implementação de Sessões**: Código PHP e JavaScript para controle de sessão
- **Fluxos Protegidos**: Diagramas de fluxo de autenticação e proteção de páginas
- **Diagrama ER Evoluído**: Atualização do esquema de banco com possíveis expansões
- **Mudanças no Projeto**: Comparação com a arquitetura inicial, melhorias implementadas

---

## Semana 4 - Finalização, Testes e Documentação Completa
**Data limite**: 18/11/2025

### Finalização e Revisão do Sistema

Revisão completa do sistema com:
- **Correção de Bugs**: Identificação e correção de erros encontrados
- **Otimização de Performance**: Melhorias em queries e carregamento de páginas
- **Refatoração de Código**: Padronização e limpeza do código
- **Testes de Integração**: Verificação do fluxo completo do usuário

### Teste de Segurança

Avaliação de segurança abrangente:
- **SQL Injection**: Testes com prepared statements
- **XSS**: Validação de entrada e saída de dados
- **CSRF**: Implementação de tokens de proteção
- **Controle de Acesso**: Verificação de permissões por role
- **Sessões Seguras**: Configurações de cookie e timeout

**Resultados dos Testes**:
- ✅ Proteção contra SQL injection implementada
- ✅ Validação de entrada de dados funcionando
- ✅ Sessões configuradas com segurança
- ⚠️ Recomendação: Implementar HTTPS para produção

### Documentação Completa

Documentação final incluindo:
- **Guia de Instalação**: Passos detalhados para deploy
- **Manual do Usuário**: Instruções de uso do sistema
- **Documentação Técnica**: APIs, banco de dados, arquitetura
- **Relatório de Evolução**: Cronograma, desafios e soluções

### Entregável: PDF Final Completo

**Conteúdo do PDF:**
- **Resumo Executivo**: Visão geral do projeto, objetivos alcançados
- **Código Fonte Completo**: Todos os arquivos com comentários detalhados
- **Capturas de Tela**: Interfaces do sistema em funcionamento
- **Lições Aprendidas**: 
  - Desafios técnicos encontrados e soluções
  - Melhores práticas aprendidas
  - Recomendações para projetos futuros
- **Checklist de Requisitos**: Verificação de todos os requisitos implementados
- **Preparação para Banca**: 
  - Pontos fortes do projeto
  - Áreas de melhoria identificadas
  - Demonstração do sistema funcionando

---

**Data de Atualização**: Novembro 2025
**Versão**: 1.1.0
**Status**: Concluído
---

**Data de Criação**: Dezembro 2024
**Versão**: 1.0.0
**Status**: Em desenvolvimento