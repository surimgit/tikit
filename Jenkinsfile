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

        // [Step 3] 개발용 컨테이너 배포
        stage('Deploy to Dev') {
            steps {
                echo "=== 3. Deploy to Service: ${DEV_SERVICE_NAME} ==="
                dir("${DOCKER_COMPOSE_DIR}") {
                    withCredentials([file(credentialsId: 'dev-env-file', variable: 'ENV_FILE')]) {
                        script {
                            try {
                                sh 'cp $ENV_FILE .env'
                                
                                // ★ [추가된 부분] 기존 컨테이너들을 먼저 내립니다 (충돌 방지)
                                // (주의: DB 데이터가 볼륨에 마운트되어 있어야 날아가지 않습니다)
                                sh "docker-compose -f ${DEV_COMPOSE_FILE} down"

                                // 그 다음 다시 올립니다.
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