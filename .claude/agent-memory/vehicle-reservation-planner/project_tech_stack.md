---
name: 기술 스택 및 프로젝트 개요
description: 차량 예약 웹앱의 확정된 기술 스택과 기본 구성 방향
type: project
---

## 확정된 기술 스택

- 프론트엔드: HTML/CSS/JavaScript (순수 정적 웹사이트, 프레임워크 없음, ES 모듈 방식)
- 데이터베이스: Firebase Firestore
- 호스팅: GitHub Pages
- 백엔드: Firebase 기능만 사용 (별도 서버 없음)
- 인증: Firebase Authentication (이메일/비밀번호 방식, @fis.kr 도메인만 허용)

## 확정된 요구사항

- 센터 5개: 대전, 대구, 광주, 강릉, 부산
- 각 센터 차량 2대 (차종/번호판은 관리자가 등록)
- 로그인: 이메일/비밀번호, @fis.kr 도메인만 허용 (Firebase Auth 이메일 인증)
- 예약 즉시 확정 (승인 없음)
- 예약 단위: 1시간 (타임슬롯 선택 방식)
- 이메일 도메인 검증: 클라이언트 측 도메인 체크 + Firestore Security Rules 병행

## 핵심 제약 조건

- 서버리스 아키텍처 (Firebase만으로 백엔드 대체)
- 정적 호스팅 환경 (GitHub Pages)
- 센터별 차량 2대 보유 구조
- 관리자 권한: Firestore users 컬렉션에 role 필드로 구분

## 미확인 정보

- 모바일 우선 vs PC 우선 여부 (반응형으로 대응 예정)
- 알림 방식 (이메일 알림 포함 여부)
- 예약 가능 시간대 범위 (예: 08:00~20:00)
- 차량 정비/운행 불가 기간 설정 필요 여부
