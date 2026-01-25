pipeline {
    agent any
    
    // [설정] 트리거: 'develop' 브랜치에 푸시될 때만 실행
    triggers {
        gitlab(triggerOnPush: true, triggerOnMergeRequest: true, branchFilterType: 'NameBasedFilter', includeBranchesSpec: 'be/infra-jenkins-pipeline-S14P11E103-75')
    }
    
    environment {
        // 도커 컴포즈 경로
        DOCKER_COMPOSE_DIR = '.' 
        // 백엔드 프로젝트 폴더명 (git clone 시 생성되는 폴더)
        BACKEND_DIR = 'tikit-backend' 
        DEV_COMPOSE_FILE = 'docker-compose.dev.yml'
        // ★ 중요: docker-compose.dev.yml에 정의된 '개발용' 서비스 이름
        // (예: backend-dev)
        DEV_SERVICE_NAME = 'backend-dev' 
    }

    stages {
        // [Step 1] 소스 코드 가져오기
        stage('Checkout') {
            steps {
                echo '=== 1. Checkout (Develop Branch) ==='
                checkout scm
            }
        }

        // [Step 2] 백엔드 빌드
        stage('Build Backend') {
            steps {
                echo '=== 2. Build Spring Boot (Dev) ==='
                dir("${BACKEND_DIR}") {
                    sh 'chmod +x gradlew'
                    sh './gradlew clean build -x test'                }
            }
        }

        stage('Deploy to Dev') {
            steps {
                echo "=== 3. Deploy to Service: ${DEV_SERVICE_NAME} ==="
                dir("${DOCKER_COMPOSE_DIR}") {
                    withCredentials([file(credentialsId: 'dev-env-file', variable: 'ENV_FILE')]) {
                        script {
                            try {
                                sh 'cp $ENV_FILE .env'
                                
                                // [수정] down 대신 '이름으로 강제 삭제'를 먼저 수행합니다.
                                // "|| true"는 "지울 게 없어서 에러가 나도 그냥 넘어가라"는 뜻입니다. (매우 중요 ⭐)
                                sh "docker rm -f tikit-db-dev tikit-redis-dev tikit-backend-dev || true"
                                
                                // 혹시 모르니 down도 한번 해줍니다.
                                sh "docker-compose -f ${DEV_COMPOSE_FILE} down"

                                // 이제 깨끗하니까 올립니다.
                                sh "docker-compose -f ${DEV_COMPOSE_FILE} up -d --build --force-recreate ${DEV_SERVICE_NAME}"
                            } finally {
                                sh 'rm -f .env'
                            }
                        }
                    }
                }
            }
        }
        
        // [Step 4] 청소
        stage('Cleanup') {
            steps {
                sh 'docker image prune -f'
            }
        }
    }
}