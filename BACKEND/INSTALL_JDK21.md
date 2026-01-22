# Instalar JDK 21 Completo

O Java 21 está instalado, mas apenas o JRE (Java Runtime Environment). Para compilar o projeto, você precisa do JDK completo que inclui o compilador `javac`.

## Instalar JDK 21

Execute no terminal:

```bash
sudo apt update
sudo apt install openjdk-21-jdk
```

## Verificar Instalação

Após instalar, verifique:

```bash
java -version
javac -version
```

Ambos devem mostrar a versão 21.

## Configurar JAVA_HOME

Se necessário, adicione ao `~/.bashrc`:

```bash
export JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64
export PATH=$JAVA_HOME/bin:$PATH
```

Depois recarregue:

```bash
source ~/.bashrc
```

## Compilar o Projeto

Após instalar o JDK 21:

```bash
cd BACKEND
mvn clean install
```
