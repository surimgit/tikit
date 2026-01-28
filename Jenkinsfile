pipeline {
    agent any
    
    // [설정] 트리거: 'develop' 브랜치에 푸시될 때만 실행
    triggers {
        gitlab(triggerOnPush: true, triggerOnMergeRequest: true, branchFilterType: 'NameBasedFilter', includeBranchesSpec: 'develop')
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
                            sh './gradlew clean build -x test'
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
                                
                                // [수정] down 대신 '이름으로 강제 삭제'를 먼저 수행합니다.
                                // "|| true"는 "지울 게 없어서 에러가 나도 그냥 넘어가라"는 뜻입니다. (매우 중요 ⭐)
                                sh "docker rm -f tikit-backend-dev || true"                                

                                sh "docker-compose -f ${DEV_COMPOSE_FILE} up -d --build --no-deps ${DEV_SERVICE_NAME}"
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

    post {
        success {
            script {
                def author = sh(script: "git show -s --pretty=%an", returnStdout: true).trim()
                def message = sh(script: "git show -s --pretty=%s", returnStdout: true).trim()
                def branch = env.BRANCH_NAME ?: env.GIT_BRANCH

                def msg = "#### 🚀 Backend 빌드 & 배포 성공!\n" +
                          "**프로젝트:** ${env.JOB_NAME}\n" +
                          "**빌드 번호:** #${env.BUILD_NUMBER}\n" +
                          "**브랜치:** `${branch}`\n" +
                          "**작성자:** ${author}\n" +
                          "**커밋:** ${message}\n" +
                          "**시간:** ${currentBuild.durationString}\n\n" +
                          "[🔗 Jenkins 로그 확인](${env.BUILD_URL})"
                
                mattermostSend (
                    color: "#00c853", 
                    message: msg,
                    channel: "#Tikit-CICD",
                    endpoint: "https://meeting.ssafy.com/hooks/ca6xh3164iyh5jfj3h7axs3djy" 
                )
            }
        }
        failure {
            script {
                def author = sh(script: "git show -s --pretty=%an", returnStdout: true).trim()
                def message = sh(script: "git show -s --pretty=%s", returnStdout: true).trim()
                def branch = env.BRANCH_NAME ?: env.GIT_BRANCH
                
                def msg = "#### 💣 Backend 빌드 실패...\n" +
                          "**프로젝트:** ${env.JOB_NAME}\n" +
                          "**빌드 번호:** #${env.BUILD_NUMBER}\n" +
                          "**브랜치:** `${branch}`\n" +
                          "**작성자:** ${author}\n" +
                          "**커밋:** ${message}\n" +
                          "**시간:** ${currentBuild.durationString}\n\n" +
                          "[🔗 에러 로그 확인](${env.BUILD_URL}console)"
                
                mattermostSend (
                    color: "#d50000",
                    message: msg,
                    channel: "#Tikit-CICD",
                    endpoint: "https://meeting.ssafy.com/hooks/ca6xh3164iyh5jfj3h7axs3djy"
                )
            }
        }
    }
}