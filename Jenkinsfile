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
        SPRING_PROFILES_ACTIVE = 'dev'  // dev + application.yml 읽음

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
                    // [추가] 젠킨스 금고에서 'firebase-key' 꺼내오기
                    withCredentials([file(credentialsId: 'firebase-key', variable: 'FIREBASE_KEY')]) {
                        script {
                            // 1. 빌드하기 전에, 리소스 폴더로 키 파일을 복사해 넣습니다.
                            // (src/main/resources/firebase-key.json 위치로)
                            sh 'cp $FIREBASE_KEY src/main/resources/firebase-key.json'
                            
                            // 2. 이제 파일이 있으니 빌드가 성공합니다.
                            sh 'chmod +x gradlew'
                            sh './gradlew clean build'
                        }
                    }
                }
            }
        }

        // [Step 3] 백엔드 배포
        stage('Deploy to Dev') {
            steps {
                echo "=== 3. Deploy to Service: ${DEV_SERVICE_NAME} ==="
                dir("${DOCKER_COMPOSE_DIR}") {
                    withCredentials([file(credentialsId: 'dev-env-file', variable: 'ENV_FILE')]) {
                        script {
                            try {
                                sh 'cp $ENV_FILE .env'
                                
                                // docker-compose의 --force-recreate 및 --no-deps 옵션을 사용합니다.
                                // --force-recreate: 컨테이너 강제 재생성
                                // --no-deps: 연결된 다른 서비스(DB, Redis 등)는 건드리지 않고 오직 이 서비스만 배포 (충돌 방지 핵심)
                                sh "docker-compose -f ${DEV_COMPOSE_FILE} up -d --build --force-recreate --no-deps ${DEV_SERVICE_NAME}"                            } finally {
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