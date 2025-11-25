<?php
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit(0);
}

require_once '../config/database.php';
require_once '../classes/Usuario.php';

$database = new Database();
$db = $database->getConnection();
$usuario = new Usuario($db);

$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents('php://input'), true);

switch($method) {
    case 'POST':
        $action = $_GET['action'] ?? '';
        
        switch($action) {
            case 'login':
                if(isset($input['email']) && isset($input['senha'])) {
                    if($usuario->login($input['email'], $input['senha'])) {
                        session_start();
                        $_SESSION['user_id'] = $usuario->id;
                        $_SESSION['user_nome'] = $usuario->nome;
                        $_SESSION['user_email'] = $usuario->email;
                        $_SESSION['user_tipo'] = $usuario->tipo_usuario;
                        
                        echo json_encode([
                            'success' => true,
                            'message' => 'Login realizado com sucesso',
                            'user' => [
                                'id' => $usuario->id,
                                'nome' => $usuario->nome,
                                'email' => $usuario->email,
                                'tipo_usuario' => $usuario->tipo_usuario
                            ]
                        ]);
                    } else {
                        echo json_encode([
                            'success' => false,
                            'message' => 'Email ou senha incorretos'
                        ]);
                    }
                } else {
                    echo json_encode([
                        'success' => false,
                        'message' => 'Email e senha são obrigatórios'
                    ]);
                }
                break;
                
            case 'logout':
                session_start();
                session_destroy();
                echo json_encode([
                    'success' => true,
                    'message' => 'Logout realizado com sucesso'
                ]);
                break;
                
            case 'cadastrar':
                if(isset($input['nome']) && isset($input['email']) && isset($input['senha'])) {
                    // Verificar se email já existe
                    if($usuario->emailExiste($input['email'])) {
                        echo json_encode([
                            'success' => false,
                            'message' => 'Email já cadastrado'
                        ]);
                        break;
                    }
                    
                    $usuario->nome = $input['nome'];
                    $usuario->email = $input['email'];
                    $usuario->senha = $input['senha'];
                    $usuario->tipo_usuario = 'usuario';
                    
                    if($usuario->criar()) {
                        echo json_encode([
                            'success' => true,
                            'message' => 'Usuário cadastrado com sucesso'
                        ]);
                    } else {
                        echo json_encode([
                            'success' => false,
                            'message' => 'Erro ao cadastrar usuário'
                        ]);
                    }
                } else {
                    echo json_encode([
                        'success' => false,
                        'message' => 'Nome, email e senha são obrigatórios'
                    ]);
                }
                break;
                
            case 'reset_password':
                if(isset($input['email'])) {
                    $token = $usuario->gerarTokenReset($input['email']);
                    if($token) {
                        // Aqui você pode enviar o token por email
                        // Por enquanto, vamos retornar o token (em produção, envie por email)
                        echo json_encode([
                            'success' => true,
                            'message' => 'Token gerado com sucesso',
                            'token' => $token // Em produção, não retorne o token
                        ]);
                    } else {
                        echo json_encode([
                            'success' => false,
                            'message' => 'Email não encontrado'
                        ]);
                    }
                } else {
                    echo json_encode([
                        'success' => false,
                        'message' => 'Email é obrigatório'
                    ]);
                }
                break;
                
            case 'reset_password_confirm':
                if(isset($input['token']) && isset($input['nova_senha'])) {
                    if($usuario->redefinirSenhaComToken($input['token'], $input['nova_senha'])) {
                        echo json_encode([
                            'success' => true,
                            'message' => 'Senha redefinida com sucesso'
                        ]);
                    } else {
                        echo json_encode([
                            'success' => false,
                            'message' => 'Token inválido ou expirado'
                        ]);
                    }
                } else {
                    echo json_encode([
                        'success' => false,
                        'message' => 'Token e nova senha são obrigatórios'
                    ]);
                }
                break;
                
            default:
                echo json_encode([
                    'success' => false,
                    'message' => 'Ação não encontrada'
                ]);
        }
        break;
        
    case 'GET':
        $action = $_GET['action'] ?? '';
        
        switch($action) {
            case 'check_session':
                session_start();
                if(isset($_SESSION['user_id'])) {
                    echo json_encode([
                        'success' => true,
                        'logged_in' => true,
                        'user' => [
                            'id' => $_SESSION['user_id'],
                            'nome' => $_SESSION['user_nome'],
                            'email' => $_SESSION['user_email'],
                            'tipo_usuario' => $_SESSION['user_tipo']
                        ]
                    ]);
                } else {
                    echo json_encode([
                        'success' => true,
                        'logged_in' => false
                    ]);
                }
                break;
                
            default:
                echo json_encode([
                    'success' => false,
                    'message' => 'Ação não encontrada'
                ]);
        }
        break;
        
    default:
        echo json_encode([
            'success' => false,
            'message' => 'Método não permitido'
        ]);
}
?>
