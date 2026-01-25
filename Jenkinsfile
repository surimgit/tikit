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

        // [Step 3] 개발 서버만 교체 (무중단 아님, 개발용은 잠시 끊겨도 됨)
        stage('Deploy to Dev') {
            steps {
                echo "=== 3. Deploy to Service: ${DEV_SERVICE_NAME} ==="
                dir("${DOCKER_COMPOSE_DIR}") {
                    // [보안 핵심] 젠킨스 금고(Credentials)에서 파일을 꺼내와서 '.env'로 저장
                    withCredentials([file(credentialsId: 'dev-env-file', variable: 'ENV_FILE')]) {
                        // 1. 금고에서 꺼낸 파일을 작업 공간에 .env로 복사
                        sh 'cp $ENV_FILE .env'
                        
                        // 2. 이제 .env가 있으니 도커 컴포즈 실행 가능
                        sh "docker-compose -f ${DEV_COMPOSE_FILE} up -d --build --force-recreate ${DEV_SERVICE_NAME}"
                        
                        // (옵션) 3. 보안을 위해 배포 후 .env 삭제 (선택 사항, withCredentials가 끝나면 알아서 처리하긴 함)
                        sh 'rm -f .env'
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