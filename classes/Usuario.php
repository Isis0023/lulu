<?php
require_once '../config/database.php';

class Usuario {
    private $conn;
    private $table_name = "usuarios";

    public $id;
    public $nome;
    public $email;
    public $senha;
    public $tipo_usuario;
    public $data_cadastro;
    public $ultimo_login;
    public $ativo;
    public $token_reset;
    public $token_expires;

    public function __construct($db) {
        $this->conn = $db;
    }

    // Criar usuário
    public function criar() {
        $query = "INSERT INTO " . $this->table_name . " 
                  SET nome=:nome, email=:email, senha=:senha, tipo_usuario=:tipo_usuario";
        
        $stmt = $this->conn->prepare($query);
        
        $this->nome = htmlspecialchars(strip_tags($this->nome));
        $this->email = htmlspecialchars(strip_tags($this->email));
        $this->senha = password_hash($this->senha, PASSWORD_DEFAULT);
        $this->tipo_usuario = htmlspecialchars(strip_tags($this->tipo_usuario));
        
        $stmt->bindParam(":nome", $this->nome);
        $stmt->bindParam(":email", $this->email);
        $stmt->bindParam(":senha", $this->senha);
        $stmt->bindParam(":tipo_usuario", $this->tipo_usuario);
        
        if($stmt->execute()) {
            return true;
        }
        return false;
    }

    // Login
    public function login($email, $senha) {
        $query = "SELECT id, nome, email, senha, tipo_usuario, ativo 
                  FROM " . $this->table_name . " 
                  WHERE email = :email AND ativo = 1";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":email", $email);
        $stmt->execute();
        
        if($stmt->rowCount() > 0) {
            $row = $stmt->fetch(PDO::FETCH_ASSOC);
            if(password_verify($senha, $row['senha'])) {
                $this->id = $row['id'];
                $this->nome = $row['nome'];
                $this->email = $row['email'];
                $this->tipo_usuario = $row['tipo_usuario'];
                $this->ativo = $row['ativo'];
                
                // Atualizar último login
                $this->atualizarUltimoLogin();
                
                return true;
            }
        }
        return false;
    }

    // Atualizar último login
    private function atualizarUltimoLogin() {
        $query = "UPDATE " . $this->table_name . " SET ultimo_login = NOW() WHERE id = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id", $this->id);
        $stmt->execute();
    }

    // Buscar usuário por ID
    public function buscarPorId($id) {
        $query = "SELECT id, nome, email, tipo_usuario, data_cadastro, ultimo_login, ativo 
                  FROM " . $this->table_name . " WHERE id = :id";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id", $id);
        $stmt->execute();
        
        if($stmt->rowCount() > 0) {
            $row = $stmt->fetch(PDO::FETCH_ASSOC);
            $this->id = $row['id'];
            $this->nome = $row['nome'];
            $this->email = $row['email'];
            $this->tipo_usuario = $row['tipo_usuario'];
            $this->data_cadastro = $row['data_cadastro'];
            $this->ultimo_login = $row['ultimo_login'];
            $this->ativo = $row['ativo'];
            return true;
        }
        return false;
    }

    // Atualizar usuário
    public function atualizar() {
        $query = "UPDATE " . $this->table_name . " 
                  SET nome=:nome, email=:email, tipo_usuario=:tipo_usuario, ativo=:ativo 
                  WHERE id=:id";
        
        $stmt = $this->conn->prepare($query);
        
        $this->nome = htmlspecialchars(strip_tags($this->nome));
        $this->email = htmlspecialchars(strip_tags($this->email));
        $this->tipo_usuario = htmlspecialchars(strip_tags($this->tipo_usuario));
        
        $stmt->bindParam(":nome", $this->nome);
        $stmt->bindParam(":email", $this->email);
        $stmt->bindParam(":tipo_usuario", $this->tipo_usuario);
        $stmt->bindParam(":ativo", $this->ativo);
        $stmt->bindParam(":id", $this->id);
        
        if($stmt->execute()) {
            return true;
        }
        return false;
    }

    // Atualizar senha
    public function atualizarSenha($nova_senha) {
        $query = "UPDATE " . $this->table_name . " SET senha=:senha WHERE id=:id";
        $stmt = $this->conn->prepare($query);
        
        $senha_hash = password_hash($nova_senha, PASSWORD_DEFAULT);
        $stmt->bindParam(":senha", $senha_hash);
        $stmt->bindParam(":id", $this->id);
        
        if($stmt->execute()) {
            return true;
        }
        return false;
    }

    // Excluir usuário (soft delete)
    public function excluir() {
        $query = "UPDATE " . $this->table_name . " SET ativo=0 WHERE id=:id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id", $this->id);
        
        if($stmt->execute()) {
            return true;
        }
        return false;
    }

    // Listar todos os usuários (para admin)
    public function listarUsuarios() {
        $query = "SELECT id, nome, email, tipo_usuario, data_cadastro, ultimo_login, ativo 
                  FROM " . $this->table_name . " ORDER BY data_cadastro DESC";
        
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    // Verificar se email existe
    public function emailExiste($email, $id_excluir = null) {
        $query = "SELECT id FROM " . $this->table_name . " WHERE email = :email";
        
        if($id_excluir) {
            $query .= " AND id != :id";
        }
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":email", $email);
        
        if($id_excluir) {
            $stmt->bindParam(":id", $id_excluir);
        }
        
        $stmt->execute();
        return $stmt->rowCount() > 0;
    }

    // Gerar token para redefinir senha
    public function gerarTokenReset($email) {
        $token = bin2hex(random_bytes(32));
        $expires = date('Y-m-d H:i:s', strtotime('+1 hour'));
        
        $query = "UPDATE " . $this->table_name . " 
                  SET token_reset=:token, token_expires=:expires 
                  WHERE email=:email";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":token", $token);
        $stmt->bindParam(":expires", $expires);
        $stmt->bindParam(":email", $email);
        
        if($stmt->execute()) {
            return $token;
        }
        return false;
    }

    // Redefinir senha com token
    public function redefinirSenhaComToken($token, $nova_senha) {
        $query = "SELECT id FROM " . $this->table_name . " 
                  WHERE token_reset=:token AND token_expires > NOW()";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":token", $token);
        $stmt->execute();
        
        if($stmt->rowCount() > 0) {
            $row = $stmt->fetch(PDO::FETCH_ASSOC);
            $this->id = $row['id'];
            
            if($this->atualizarSenha($nova_senha)) {
                // Limpar token
                $query_clear = "UPDATE " . $this->table_name . " 
                               SET token_reset=NULL, token_expires=NULL 
                               WHERE id=:id";
                $stmt_clear = $this->conn->prepare($query_clear);
                $stmt_clear->bindParam(":id", $this->id);
                $stmt_clear->execute();
                
                return true;
            }
        }
        return false;
    }
}
?>
