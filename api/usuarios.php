<?php
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit(0);
}

require_once '../config/database.php';
require_once '../classes/Usuario.php';

// Verificar se usuário está logado
session_start();
if(!isset($_SESSION['user_id'])) {
    echo json_encode([
        'success' => false,
        'message' => 'Usuário não autenticado'
    ]);
    exit;
}

$database = new Database();
$db = $database->getConnection();
$usuario = new Usuario($db);

$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents('php://input'), true);

switch($method) {
    case 'GET':
        $action = $_GET['action'] ?? '';
        
        switch($action) {
            case 'listar':
                // Verificar se é admin
                if($_SESSION['user_tipo'] !== 'admin') {
                    echo json_encode([
                        'success' => false,
                        'message' => 'Acesso negado. Apenas administradores.'
                    ]);
                    break;
                }
                
                $usuarios = $usuario->listarUsuarios();
                echo json_encode([
                    'success' => true,
                    'usuarios' => $usuarios
                ]);
                break;
                
            case 'buscar':
                $id = $_GET['id'] ?? null;
                if($id) {
                    // Verificar se é admin ou se está buscando seus próprios dados
                    if($_SESSION['user_tipo'] === 'admin' || $_SESSION['user_id'] == $id) {
                        if($usuario->buscarPorId($id)) {
                            echo json_encode([
                                'success' => true,
                                'usuario' => [
                                    'id' => $usuario->id,
                                    'nome' => $usuario->nome,
                                    'email' => $usuario->email,
                                    'tipo_usuario' => $usuario->tipo_usuario,
                                    'data_cadastro' => $usuario->data_cadastro,
                                    'ultimo_login' => $usuario->ultimo_login,
                                    'ativo' => $usuario->ativo
                                ]
                            ]);
                        } else {
                            echo json_encode([
                                'success' => false,
                                'message' => 'Usuário não encontrado'
                            ]);
                        }
                    } else {
                        echo json_encode([
                            'success' => false,
                            'message' => 'Acesso negado'
                        ]);
                    }
                } else {
                    echo json_encode([
                        'success' => false,
                        'message' => 'ID do usuário é obrigatório'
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
        
    case 'PUT':
        $action = $_GET['action'] ?? '';
        
        switch($action) {
            case 'atualizar':
                if(isset($input['id']) && isset($input['nome']) && isset($input['email'])) {
                    $id = $input['id'];
                    
                    // Verificar se é admin ou se está editando seus próprios dados
                    if($_SESSION['user_tipo'] === 'admin' || $_SESSION['user_id'] == $id) {
                        
                        // Verificar se email já existe (exceto para o próprio usuário)
                        if($usuario->emailExiste($input['email'], $id)) {
                            echo json_encode([
                                'success' => false,
                                'message' => 'Email já cadastrado'
                            ]);
                            break;
                        }
                        
                        $usuario->id = $id;
                        $usuario->nome = $input['nome'];
                        $usuario->email = $input['email'];
                        $usuario->tipo_usuario = $_SESSION['user_tipo'] === 'admin' ? 
                            ($input['tipo_usuario'] ?? 'usuario') : 'usuario';
                        $usuario->ativo = $_SESSION['user_tipo'] === 'admin' ? 
                            ($input['ativo'] ?? true) : true;
                        
                        if($usuario->atualizar()) {
                            echo json_encode([
                                'success' => true,
                                'message' => 'Usuário atualizado com sucesso'
                            ]);
                        } else {
                            echo json_encode([
                                'success' => false,
                                'message' => 'Erro ao atualizar usuário'
                            ]);
                        }
                    } else {
                        echo json_encode([
                            'success' => false,
                            'message' => 'Acesso negado'
                        ]);
                    }
                } else {
                    echo json_encode([
                        'success' => false,
                        'message' => 'ID, nome e email são obrigatórios'
                    ]);
                }
                break;
                
            case 'atualizar_senha':
                if(isset($input['id']) && isset($input['nova_senha'])) {
                    $id = $input['id'];
                    
                    // Verificar se é admin ou se está editando sua própria senha
                    if($_SESSION['user_tipo'] === 'admin' || $_SESSION['user_id'] == $id) {
                        $usuario->id = $id;
                        
                        if($usuario->atualizarSenha($input['nova_senha'])) {
                            echo json_encode([
                                'success' => true,
                                'message' => 'Senha atualizada com sucesso'
                            ]);
                        } else {
                            echo json_encode([
                                'success' => false,
                                'message' => 'Erro ao atualizar senha'
                            ]);
                        }
                    } else {
                        echo json_encode([
                            'success' => false,
                            'message' => 'Acesso negado'
                        ]);
                    }
                } else {
                    echo json_encode([
                        'success' => false,
                        'message' => 'ID e nova senha são obrigatórios'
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
        
    case 'DELETE':
        $action = $_GET['action'] ?? '';
        
        switch($action) {
            case 'excluir':
                $id = $_GET['id'] ?? null;
                
                // Apenas admins podem excluir usuários
                if($_SESSION['user_tipo'] !== 'admin') {
                    echo json_encode([
                        'success' => false,
                        'message' => 'Acesso negado. Apenas administradores.'
                    ]);
                    break;
                }
                
                if($id) {
                    $usuario->id = $id;
                    
                    if($usuario->excluir()) {
                        echo json_encode([
                            'success' => true,
                            'message' => 'Usuário excluído com sucesso'
                        ]);
                    } else {
                        echo json_encode([
                            'success' => false,
                            'message' => 'Erro ao excluir usuário'
                        ]);
                    }
                } else {
                    echo json_encode([
                        'success' => false,
                        'message' => 'ID do usuário é obrigatório'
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
