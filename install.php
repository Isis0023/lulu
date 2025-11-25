<?php
// Instalador do Sistema Lulu
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Instalador - Lulu Financeiro</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" rel="stylesheet">
    <script>
        tailwind.config = {
            darkMode: 'class',
        }
    </script>
</head>
<body class="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 min-h-screen dark">
    <div class="container mx-auto px-4 py-8">
        <div class="max-w-2xl mx-auto bg-gray-800 border border-gray-700 rounded-xl shadow-2xl p-8">
            <div class="text-center mb-8">
                <div class="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full p-6 w-24 h-24 mx-auto mb-4 flex items-center justify-center shadow-lg">
                    <i class="fas fa-chart-line text-white text-4xl"></i>
                </div>
                <h1 class="text-4xl font-bold text-white mb-2 bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">Instalador Lulu</h1>
                <p class="text-gray-300 text-lg">Configure seu sistema de gestão financeira</p>
            </div>

            <div class="space-y-6">
                <div class="bg-blue-900/30 border border-blue-500/30 p-4 rounded-xl">
                    <h3 class="font-semibold text-blue-400 mb-2">
                        <i class="fas fa-database mr-2"></i>1. Configurar Banco de Dados
                    </h3>
                    <p class="text-blue-300 text-sm">
                        Execute o arquivo <code class="bg-blue-800/50 px-2 py-1 rounded text-blue-200">database.sql</code> no MySQL Workbench ou phpMyAdmin para criar o banco de dados e as tabelas necessárias.
                    </p>
                </div>

                <div class="bg-emerald-900/30 border border-emerald-500/30 p-4 rounded-xl">
                    <h3 class="font-semibold text-emerald-400 mb-2">
                        <i class="fas fa-cog mr-2"></i>2. Configurar Conexão
                    </h3>
                    <p class="text-emerald-300 text-sm">
                        Verifique as configurações de banco de dados no arquivo <code class="bg-emerald-800/50 px-2 py-1 rounded text-emerald-200">config/database.php</code>.
                    </p>
                </div>

                <div class="bg-purple-900/30 border border-purple-500/30 p-4 rounded-xl">
                    <h3 class="font-semibold text-purple-400 mb-2">
                        <i class="fas fa-user-shield mr-2"></i>3. Usuário Administrador
                    </h3>
                    <p class="text-purple-300 text-sm">
                        <strong>Email:</strong> admin@lulu.com<br>
                        <strong>Senha:</strong> password
                    </p>
                </div>

                <div class="bg-orange-900/30 border border-orange-500/30 p-4 rounded-xl">
                    <h3 class="font-semibold text-orange-400 mb-2">
                        <i class="fas fa-rocket mr-2"></i>4. Iniciar Sistema
                    </h3>
                    <p class="text-orange-300 text-sm">
                        Após configurar o banco, clique no botão abaixo para acessar o sistema de gestão financeira.
                    </p>
                </div>
            </div>

            <div class="mt-8 text-center">
                <a href="index.html" class="bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-8 py-4 rounded-xl hover:from-emerald-700 hover:to-teal-700 transition duration-200 inline-flex items-center font-semibold shadow-lg">
                    <i class="fas fa-play mr-2"></i>
                    Iniciar Sistema Financeiro
                </a>
            </div>

            <div class="mt-6 text-center">
                <a href="README.md" target="_blank" class="text-emerald-400 hover:text-emerald-300 text-sm transition duration-200">
                    <i class="fas fa-book mr-1"></i>
                    Ver documentação completa
                </a>
            </div>
        </div>
    </div>
</body>
</html>
