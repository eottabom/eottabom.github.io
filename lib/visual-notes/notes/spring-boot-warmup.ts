import type { VisualNote } from '../types';

export const springBootWarmup: VisualNote = {
    slug: 'spring-boot-warmup',
    title: '첫 요청이 느린 이유, Warm-up으로 개선하기',
    subtitle: 'Spring Boot 서버의 첫 요청이 느린 이유와, Warm-up으로 개선하는 방법을 살펴봐요.',
    category: 'Spring Boot',
    sourceSlug: 'spring-boot-warmup',
    frames: [
        { label: 'Spring Boot / Warm-up', heading: '첫 요청이 느린 이유', emphasis: 'Warm-up으로 개선하기', kind: 'cover', tone: 'sand', duration: 4000, image: '/img/visual-notes/eottanyang-laptop.png' },
        { label: '01 / 문제', heading: 'Ready여도', emphasis: '첫 요청이 느릴 수 있어요', lead: '새 서버는 Ready가 되면 바로 요청을 받기 시작해요.', kind: 'flow', tone: 'cream', duration: 6000, visual: 'latency', items: [
            { label: '1', title: '빈 생성, 웹 서버 시작', detail: '서버가 떠요' },
            { label: '2', title: 'Ready', detail: '바로 요청을 받기 시작해요' },
            { label: '3', title: '첫 요청', detail: '처음 하는 일을 이때 처리해요' },
        ] },
        { label: '02 / 원인 1', heading: '처음 부를 때', emphasis: '연결해요', lead: 'DB, Redis, 다른 서비스와의 연결은 처음 쓸 때 맺어요.', kind: 'list', tone: 'peach', duration: 5500, visual: 'routes', items: [
            { label: 'DB', title: '커넥션 풀 만들기', detail: '시작할 때 DB를 쓰는 곳이 없으면 첫 조회 때 만들어요.', icon: 'database' },
            { label: '외부', title: 'Redis, 다른 서비스 연결', detail: '처음 부를 때 네트워크 연결을 맺어요.', icon: 'external' },
        ] },
        { label: '03 / 원인 2', heading: '처음 쓰는 코드를', emphasis: '그때 읽어요', lead: 'JVM은 클래스를 처음 쓸 때 파일에서 읽어 메모리에 올려요. 이걸 클래스 로딩이라고 해요.', kind: 'list', tone: 'mint', duration: 5500, visual: 'classload', items: [
            { label: '첫 요청', title: '경로의 클래스를 한꺼번에', detail: '처음 지나가는 API 경로의 코드를 이때 읽어요.', icon: 'code' },
            { label: '다음', title: '올라온 클래스를 다시 써요', detail: '두 번째 요청부터는 다시 읽지 않아요.' },
        ] },
        { label: '04 / 미리 호출', heading: '미리 호출한 경로는', emphasis: '첫 비용이 빠져요', lead: '첫 연결과 클래스 로딩은 한 번 하고 나면 다시 하지 않아요.', kind: 'list', tone: 'cream', duration: 5500, visual: 'once', items: [
            { label: '1회', title: '첫 연결, 클래스 로딩', detail: '한 번 하면 다음 요청부터는 다시 하지 않아요.' },
            { label: '반복', title: 'JIT 컴파일은 대상이 아니에요', detail: '같은 코드가 수백 번 넘게 불려야 진행돼요.' },
        ] },
        { label: '05 / Warm-up', heading: '사용자보다', emphasis: '먼저 한 번 불러요', lead: '사용자가 오기 전에 서버가 자기 API를 한 번 불러요.', kind: 'list', tone: 'peach', duration: 5500, visual: 'warmup', items: [
            { label: '미리', title: '같은 길을 먼저 지나가요', detail: '필터, 컨트롤러, JSON 변환까지 실제 요청과 같아요.' },
            { label: '효과', title: '첫 사용자가 덜 기다려요', detail: '미리 호출한 경로는 연결과 코드 읽기가 끝나 있어요.' },
        ] },
        { label: '06 / 언제', heading: '실제 요청을', emphasis: '받기 전에 불러요', lead: '시작 마지막에 한 번 부르고, 끝나면 Ready가 돼요.', kind: 'flow', tone: 'dark', duration: 6500, visual: 'gate', items: [
            { label: '1', title: '서버 시작', detail: '포트가 열려요' },
            { label: '2', title: 'Warm-up 1회', detail: '자기 API를 불러요' },
            { label: '3', title: 'Ready', detail: '실제 요청을 받아요' },
        ], note: 'Warm-up 중에는 readiness가 503이라서 밖의 요청은 들어오지 않아요.' },
        { label: '07 / 어디에 둘까', heading: 'Warm-up은', emphasis: 'Runner에서 불러요', lead: '이 예제는 포트가 열린 뒤, Ready 전에 도는 ApplicationRunner를 써요.', kind: 'list', tone: 'mint', duration: 6000, items: [
            { label: '안 됨', title: '@PostConstruct', detail: '포트가 아직 닫혀 있어 HTTP로 부를 수 없어요.', icon: 'stop' },
            { label: '맞음', title: 'ApplicationRunner', detail: '포트가 열린 뒤 돌고, 끝나야 Ready가 돼요.', icon: 'shield' },
            { label: '주의', title: 'ApplicationReadyEvent 리스너', detail: '동기로 두면 Runner와 같지만, @Async로 넘기면 실제 요청과 겹쳐요.', icon: 'timeout' },
        ] },
        { label: '08 / DB 첫 요청', heading: 'DB 첫 요청이', emphasis: '206.1 → 3.8ms', lead: '서버를 10번씩 새로 띄워 Ready 뒤 /users/1 첫 요청을 쟀어요.', kind: 'metrics', tone: 'cream', duration: 6000, visual: 'bars', items: [
            { label: 'Warm-up 없음', title: '206.1', detail: 'ms' },
            { label: 'Warm-up 1회', title: '3.8', detail: 'ms' },
        ], note: '중앙값이에요. Redis는 264.9ms에서 3.5ms로, 다른 서비스 API는 57.8ms에서 3.1ms로 줄었어요.' },
        { label: '09 / 직접 부르기', heading: 'DB만 직접 부르면', emphasis: '조금 남아요', lead: 'API 대신 DB 클라이언트를 직접 한 번 써 둘 수도 있어요.', kind: 'metrics', tone: 'peach', duration: 6000, visual: 'bars', items: [
            { label: 'DB만 직접', title: '14.3', detail: 'ms' },
            { label: 'API로 호출', title: '3.8', detail: 'ms' },
        ], note: '직접 부르면 Ready는 0.3초쯤 빠르지만, API 경로의 클래스 로딩이 첫 요청에 남는 것으로 보여요.' },
        { label: '10 / 몰리는 요청', heading: '몰리는 요청도', emphasis: '230.9 → 6.1ms', lead: 'Ready 3초 뒤부터 사용자 4명이 /users/1을 10초 동안 쉬지 않고 호출했어요.', kind: 'metrics', tone: 'mint', duration: 6500, visual: 'bars', items: [
            { label: 'Warm-up 없음', title: '230.9', detail: 'ms' },
            { label: 'Warm-up 1회', title: '6.1', detail: 'ms' },
        ], note: '부하 첫 1초의 가장 느린 응답이에요. 같은 1초에 처리한 요청도 초당 1,873건에서 2,630건으로 늘었어요.' },
        { label: '11 / 배포 중 응답', heading: '배포할 때', emphasis: '튀는 응답이', ending: '사라졌어요', lead: 'Rolling Update 중 가장 느린 1% 요청(p99)을 비교했어요.', kind: 'metrics', tone: 'cream', duration: 6500, visual: 'bars', items: [
            { label: 'Warm-up 없음', title: '999.5', detail: 'ms' },
            { label: 'Warm-up 1회', title: '21.4', detail: 'ms' },
        ], note: 'Blue-Green도 783.4ms에서 61.6ms로 줄었어요. 대신 새 Pod가 준비되기까지 7.4초에서 8.9초로 1.5초쯤 늦어졌어요. kind에서 Pod마다 CPU 1개, 초당 600건 조건이에요.' },
        { label: '12 / minReadySeconds', heading: '기다리는 설정으로는', emphasis: '못 피해요', lead: 'minReadySeconds는 다음 Pod로 넘어가는 속도만 늦춰요.', kind: 'list', tone: 'peach', duration: 5500, items: [
            { label: '대기', title: '그동안에도 요청을 받아요', detail: 'Ready가 된 Pod는 이미 트래픽에 들어가 있어요.' },
            { label: 'Warm-up', title: 'Ready 자체를 늦춰요', detail: '준비가 끝난 뒤에야 트래픽이 들어와요.' },
        ] },
        { label: '13 / 반복 횟수', heading: '많이 부르면', emphasis: '시작만 늦어져요', lead: '첫 요청이 튀는 문제는 한 번으로 이미 사라져요.', kind: 'list', tone: 'mint', duration: 5500, visual: 'repeat', items: [
            { label: '1회', title: 'Ready까지 3.10초', detail: 'Warm-up이 없을 때보다 0.7초쯤 늦어요.' },
            { label: '1,000회', title: 'Ready까지 7.73초', detail: '반복 동안 조금 더 빨라지지만 시작이 크게 늦어져요.' },
        ], note: '커넥션 개수도 반복 횟수가 아니라 HikariCP의 minimumIdle 설정이 정해요.' },
        { label: '14 / 다른 방법', heading: 'DB 풀만 원하면', emphasis: 'health 그룹도 있어요', lead: 'readiness 검사에 DB를 넣으면, 확인할 때 커넥션 풀이 만들어져요.', kind: 'list', tone: 'cream', duration: 6000, items: [
            { label: '설정', title: 'readinessState도 같이 넣기', detail: '빼면 Warm-up 중에도 트래픽이 들어올 수 있어요.', icon: 'lock' },
            { label: '한계', title: 'DB 연결만 준비돼요', detail: '클래스 로딩, Redis 연결은 첫 요청에 남아요.', icon: 'database' },
            { label: '위험', title: 'DB가 멈추면 Pod가 다 빠져요', detail: '외부 시스템 검사는 신중하게 넣어요.', icon: 'stop' },
        ], note: '이 방법은 따로 측정하지 않았어요.' },
        { label: '15 / 호출할 API', heading: '호출할 API는', emphasis: '이렇게 골라요', lead: '미리 부르는 것도 진짜 요청이에요.', kind: 'list', tone: 'mint', duration: 6000, items: [
            { label: '고르기', title: '첫 요청이 느린 API만', detail: 'DB, Redis, 다른 서비스를 부르거나 처음이 무거운 곳이에요.', icon: 'database' },
            { label: '안전', title: '데이터를 바꾸지 않는 API만', detail: '조회 API나 Warm-up 전용 데이터를 써요.', icon: 'shield' },
            { label: '인증', title: '끝까지 가는 API만', detail: '401로 필터에서 막히면 준비가 되지 않아요.', icon: 'lock' },
        ] },
        { label: '16 / 운영할 때', heading: '운영할 때', emphasis: '이것도 챙겨요', lead: 'Warm-up도 시작 과정의 일부라서 실패와 부하를 생각해야 해요.', kind: 'list', tone: 'peach', duration: 6000, items: [
            { label: '실패', title: '제한 시간과 실패 규칙', detail: '꼭 필요한 경로만 예외로 시작을 멈추고, 나머지는 로그만 남겨요.', icon: 'timeout' },
            { label: '부하', title: '한 번씩만 부르기', detail: '배포마다 경로 수와 Pod 수만큼 DB와 다른 서비스가 요청을 받아요.', icon: 'load' },
            { label: 'probe', title: '확인 주기는 짧게', detail: 'initialDelaySeconds는 늘리지 않고 periodSeconds를 짧게 둬요.', icon: 'continue' },
        ] },
    ],
};
