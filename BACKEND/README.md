# Events API - Backend

RESTful API for Event Management built with Spring Boot.

## O que é Java?

Java é uma linguagem de programação orientada a objetos, multiplataforma e amplamente usada para desenvolvimento de aplicações empresariais, web e mobile. O Spring Boot é um framework Java que simplifica o desenvolvimento de aplicações, fornecendo configuração automática e um servidor embutido.

## Pré-requisitos

Para rodar este projeto Spring Boot no Linux Mint, você precisa:

1. **Java Development Kit (JDK) 21 ou superior**
2. **Maven 3.6+** (gerenciador de dependências e build)
3. **Git** (opcional, para clonar o repositório)

## Instalação no Linux Mint

### 1. Instalar Java 21

#### Opção A: Usando apt (recomendado)

```bash
# Atualizar lista de pacotes
sudo apt update

# Instalar OpenJDK 21 (JDK completo - necessário para compilar)
sudo apt install openjdk-21-jdk

# ⚠️ IMPORTANTE: Instale o JDK, não apenas o JRE!
# O JRE (openjdk-21-jre) não inclui o compilador javac

# Verificar instalação
java -version
javac -version
```

**Nota**: Se você já tem o JRE instalado, instale o JDK completo:
```bash
sudo apt install openjdk-21-jdk
```

Você deve ver algo como:
```
openjdk version "21.0.x" 2024-xx-xx
OpenJDK Runtime Environment (build 21.0.x+x-Ubuntu-xx)
OpenJDK 64-Bit Server VM (build 21.0.x+x-Ubuntu-xx, mixed mode, sharing)
```

#### Opção B: Instalar múltiplas versões (SDKMAN - recomendado para desenvolvedores)

```bash
# Instalar SDKMAN
curl -s "https://get.sdkman.io" | bash

# Recarregar o shell
source "$HOME/.sdkman/bin/sdkman-init.sh"

# Instalar Java 21
sdk install java 21.0.1-tem

# Definir como padrão
sdk default java 21.0.1-tem

# Verificar
java -version
```

### 2. Instalar Maven

#### Opção A: Usando apt

```bash
# Instalar Maven
sudo apt install maven

# Verificar instalação
mvn -version
```

#### Opção B: Instalar versão mais recente manualmente

```bash
# Baixar Maven (versão mais recente)
cd /tmp
wget https://dlcdn.apache.org/maven/maven-3/3.9.5/binaries/apache-maven-3.9.5-bin.tar.gz

# Extrair
tar -xzf apache-maven-3.9.5-bin.tar.gz

# Mover para /opt
sudo mv apache-maven-3.9.5 /opt/maven

# Configurar variáveis de ambiente
echo 'export M2_HOME=/opt/maven' >> ~/.bashrc
echo 'export PATH=${M2_HOME}/bin:${PATH}' >> ~/.bashrc

# Recarregar
source ~/.bashrc

# Verificar
mvn -version
```

#### Opção C: Usando SDKMAN (recomendado)

```bash
# Se você já instalou SDKMAN acima
sdk install maven

# Verificar
mvn -version
```

### 3. Configurar JAVA_HOME (se necessário)

Se o Maven não encontrar o Java automaticamente:

```bash
# Encontrar o caminho do Java
which java
readlink -f $(which java)

# Ou
sudo update-alternatives --config java

# Adicionar ao ~/.bashrc
echo 'export JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64' >> ~/.bashrc
# (Ajuste o caminho conforme sua instalação)

# Recarregar
source ~/.bashrc

# Verificar
echo $JAVA_HOME
```

## Verificação da Instalação

Execute os seguintes comandos para verificar se tudo está instalado corretamente:

```bash
# Verificar Java
java -version
javac -version

# Verificar Maven
mvn -version

# Verificar JAVA_HOME (deve mostrar um caminho)
echo $JAVA_HOME
```

O `mvn -version` deve mostrar algo como:
```
Apache Maven 3.9.5
Maven home: /opt/maven
Java version: 21.0.9, vendor: Ubuntu
Java home: /usr/lib/jvm/java-21-openjdk-amd64
Default locale: pt_BR, platform encoding: UTF-8
OS name: "linux", version: "5.x.x-generic", arch: "amd64", family: "unix"
```

## Executando o Projeto

### 1. Navegar até o diretório do backend

```bash
cd BACKEND
```

### 2. Compilar o projeto

```bash
mvn clean install
```

Este comando irá:
- Baixar todas as dependências (pode demorar na primeira vez)
- Compilar o código Java
- Executar testes (se houver)
- Gerar o arquivo JAR

### 3. Executar a aplicação

```bash
mvn spring-boot:run
```

Ou, se preferir usar o JAR gerado:

```bash
# Gerar JAR
mvn clean package

# Executar
java -jar target/events-api-1.0.0.jar
```

### 4. Verificar se está rodando

A aplicação estará disponível em:
- **API**: http://localhost:8080
- **Health Check**: http://localhost:8080/actuator/health (se configurado)

Você deve ver logs no terminal indicando que o Spring Boot iniciou:
```
Started EventsApiApplication in X.XXX seconds
```

## Estrutura do Projeto

```
BACKEND/
├── pom.xml                          # Configuração Maven
├── src/
│   ├── main/
│   │   ├── java/com/cogynite/
│   │   │   ├── api/                  # Controllers, DTOs, Mappers
│   │   │   ├── config/               # Configurações
│   │   │   ├── domain/               # Entidades e Repositórios
│   │   │   ├── security/             # JWT e Segurança
│   │   │   ├── service/              # Lógica de Negócio
│   │   │   └── EventsApiApplication.java
│   │   └── resources/
│   │       └── application.properties # Configurações da aplicação
│   └── test/                         # Testes
└── target/                           # Arquivos compilados (gerado)
```

## Comandos Úteis

```bash
# Limpar e compilar
mvn clean compile

# Executar testes
mvn test

# Gerar JAR executável
mvn clean package

# Executar aplicação
mvn spring-boot:run

# Ver dependências do projeto
mvn dependency:tree

# Atualizar dependências
mvn versions:display-dependency-updates
```

## Solução de Problemas

### Erro: "JAVA_HOME is not set"

```bash
# Encontrar o Java
sudo update-alternatives --config java

# Adicionar ao ~/.bashrc (ajuste o caminho)
export JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64
export PATH=$JAVA_HOME/bin:$PATH

# Recarregar
source ~/.bashrc
```

### Erro: "mvn: command not found"

```bash
# Instalar Maven
sudo apt install maven

# Ou verificar se está no PATH
which mvn
```

### Erro: "Port 8080 already in use"

```bash
# Verificar qual processo está usando a porta
sudo lsof -i :8080

# Matar o processo (substitua PID pelo número do processo)
kill -9 PID

# Ou mudar a porta em application.properties
server.port=8081
```

### Erro ao baixar dependências

```bash
# Limpar cache do Maven
rm -rf ~/.m2/repository

# Tentar novamente
mvn clean install
```

### Banco de dados não criado

O SQLite cria o arquivo `events.db` automaticamente na primeira execução. Se houver problemas:

```bash
# Verificar permissões
ls -la events.db

# Se necessário, criar manualmente
touch events.db
chmod 664 events.db
```

## Configuração

### Alterar porta do servidor

Edite `src/main/resources/application.properties`:

```properties
server.port=8080
```

### Configurar CORS

Edite `src/main/resources/application.properties`:

```properties
cors.allowed-origins=http://localhost:5173,http://localhost:3000
```

### Configurar JWT

Edite `src/main/resources/application.properties`:

```properties
jwt.secret=sua-chave-secreta-aqui-min-256-bits
jwt.expiration=86400000  # 24 horas em milissegundos
```

## Desenvolvimento

### IDE Recomendada

- **IntelliJ IDEA** (Community Edition é gratuita)
- **VS Code** com extensões Java
- **Eclipse**

### Extensões VS Code úteis

- Extension Pack for Java
- Spring Boot Extension Pack
- Maven for Java

## API Endpoints

### Documentação Swagger

A API possui documentação interativa via Swagger UI:

- **Swagger UI**: http://localhost:8080/swagger-ui.html
- **OpenAPI JSON**: http://localhost:8080/api-docs

No Swagger UI você pode:
- Ver todos os endpoints disponíveis
- Testar os endpoints diretamente no navegador
- Ver exemplos de requisições e respostas
- Autenticar usando o botão "Authorize" (use o token JWT retornado no login)

### Autenticação

- `POST /auth/login` - Login (público)
  ```json
  {
    "email": "admin@example.com",
    "password": "admin123"
  }
  ```

### Eventos

- `GET /events` - Listar eventos (público)
- `GET /events/{id}` - Buscar evento (público)
- `POST /events` - Criar evento (autenticado)
- `PATCH /events/{id}` - Atualizar evento (autenticado)
- `DELETE /events/{id}` - Deletar evento (autenticado)

## Usuários Padrão

A aplicação inicializa com os seguintes usuários:

- **Admin**: `admin@example.com` / `admin123`
- **User**: `joao@email.com` / `user123`

## Banco de Dados

- **Tipo**: SQLite
- **Arquivo**: `events.db` (criado automaticamente)
- **Localização**: Raiz do projeto BACKEND/
- **Dados**: Pré-populado com eventos de exemplo na primeira execução

## Próximos Passos

1. Execute `mvn spring-boot:run` para iniciar a API
2. Teste os endpoints usando Postman, curl ou o frontend
3. Configure o frontend para usar `http://localhost:8080`

## Recursos Adicionais

- [Spring Boot Documentation](https://spring.io/projects/spring-boot)
- [Maven Guide](https://maven.apache.org/guides/)
- [Java Documentation](https://docs.oracle.com/en/java/)
