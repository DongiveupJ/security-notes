---
layout: post
title: "Kimsuky와 Konni는 어떤 관계인가: 두 위협 행위자의 관계 조사"
date: 2026-12-29 15:30:00 +0900
category: technical-writing
description: BABYSHARK 공격과 Konni 피싱 공격에서 출발해 두 북한 위협 행위자의 이름과 관계를 추적한 위협 인텔리전스 조사 기록
quiz:
  question: "2017년에 Cisco Talos가 KONNI라는 이름을 처음 공개했을 때, 이 이름은 무엇을 가리켰나요?"
  options:
    - "정찰총국 63연구소와 연결된 공격 그룹"
    - "한국의 안보 관련 기관을 노린 첩보 캠페인"
    - "3년 넘게 알려지지 않았던 원격제어 악성코드"
  answer: 3
  explanation: "KONNI는 처음에 악성코드의 이름이었습니다. 이후 비슷한 활동이 하나로 묶이면서 그 배후의 행위자도 Konni라고 부르게 됐습니다. 반면 Kimsuky는 처음에 캠페인의 이름이었습니다. 그래서 'KONNI 악성코드를 사용했다'와 'Konni 그룹의 공격이다'는 구분해야 합니다."
---

## 0. 요약

북한과 관련된 두 공격 분석 자료에서 출발해, 각 공격자가 누구이고 서로 어떤 관계인지 조사했다. BABYSHARK 악성코드를 쓴 공격자를 P(자료 A), 개인정보 유출 자료로 위장한 악성코드를 유포한 공격자를 Q(자료 B)라고 부른다. 결론은 다음과 같다.

1. **P는 Kimsuky**로 추정한다.
2. **Q는 Konni**다. 자료 B가 직접 밝힌 이름이다.
3. **Konni는 Kimsuky의 하위 그룹**이라고 본다.

각 판단의 근거와 한계는 아래에서 서술한다.

## 1. 조사 대상과 방법

### 1.1 자료 A: BABYSHARK 사용자 (P)

자료 A는 Huntress가 2022년 3월 1일에 공개한 [Targeted APT Activity: BABYSHARK Is Out for Blood](https://www.huntress.com/blog/targeted-apt-activity-babyshark-is-out-for-blood)다. 북한 행위자가 국가안보 싱크탱크에 침투해 1년 가까이 머문 사건을 분석했다.

| 항목 | 내용 |
| --- | --- |
| 피해 대상 | 국가안보 싱크탱크의 특정 직원 |
| 활동 시기 | 가장 이른 흔적은 2021년 3월, 발견은 2022년 2월 16일 |
| 악성코드 | BABYSHARK(다른 자료에서는 BabyShark로도 표기). KimJongRAT 변종으로 보이는 DLL도 발견 |
| 인프라 | hodbeast\[.\]com, worldinfocontact\[.\]club 등의 C2와 Google Drive, OneDrive |

공격은 다음 순서로 진행됐다.

1. 미국의 소리(VOA) 필자를 사칭한 메일로 접근한 뒤, 암호가 걸린 압축 파일을 OneDrive 링크로 보냈다.
2. 압축 파일 속 Word 문서의 매크로가 실행되면서 감염이 시작됐다.
3. 예약 작업에 등록된 스크립트가 Google Drive에서 다음 단계의 악성코드를 받아 왔다.
4. 악성코드는 사용자 이름을 확인해, 노린 사용자의 PC에서만 다음 단계를 실행했다.

Huntress는 이 공격을 북한의 지원을 받는 행위자의 활동으로 봤지만, 그룹 이름은 밝히지 않았다. 이 글에서는 이 공격자를 P라고 부른다.

### 1.2 자료 B: Konni 공격 그룹 (Q)

자료 B는 AhnLab ASEC이 2023년 12월 6일에 공개한 [개인정보 유출 관련 내용으로 위장한 피싱 메일 유포 (Konni)](https://asec.ahnlab.com/ko/59625/)다. 개인정보 유출 자료로 위장한 실행 파일이 개인을 대상으로 유포된 사례를 분석했다.

| 항목 | 내용 |
| --- | --- |
| 피해 대상 | 개인 사용자 |
| 활동 시기 | 명시하지 않음. 미끼 문서의 파일 이름에 20231126이 들어 있음 |
| 악성코드 | JSE와 PowerShell 스크립트로 구성된 백도어 |
| 인프라 | gjdow\[.\]atwebpages\[.\]com |

공격은 다음 순서로 진행됐다.

1. 피싱 메일로 받은 exe 파일을 실행하면 악성 스크립트와 정상 문서가 함께 만들어진다.
2. 정상 문서가 열려 사용자는 감염을 알아차리기 어렵다.
3. 스크립트가 1분마다 반복되는 예약 작업을 등록한다.
4. PowerShell 스크립트가 C2에서 명령을 받아 실행한다. 분석 당시에는 C2에 접속할 수 없어 추가 명령은 확인되지 않았다.

ASEC은 Konni 공격 그룹이 이 파일을 유포했다고 밝혔지만, 그렇게 판단한 근거는 적지 않았다. 이 글에서는 이 공격자를 Q라고 부른다.

두 자료는 서로 반대되는 빈칸을 남긴다. 자료 A는 공격의 특징을 자세히 설명하지만 그룹 이름이 없고, 자료 B는 그룹 이름을 밝히지만 판단 근거가 없다.

### 1.3 자료를 고른 기준

자료는 세 가지 기준으로 골랐다.

1. **원문을 우선했다.** 기사보다 직접 분석한 기관의 보고서를 먼저 찾았다. 기사는 보안 업체의 분석을 보충하거나 사건과 정세를 확인할 때만 썼다.
2. **근거나 분류가 분명한 자료를 골랐다.** 악성코드, 인프라, 공격 방식, 활동 시기 중 하나라도 구체적인 근거를 제시하거나, 두 집단을 어떻게 분류하는지 직접 밝힌 자료여야 한다.
3. **한쪽 견해만 모으지 않았다.** 두 집단이 연결된다는 자료와 함께, 별개로 구분하는 자료(MSMT)와 다른 그룹과의 연결 가능성을 적은 자료(MITRE)도 넣었다.

### 1.4 자료를 찾고 분석한 방법

조사는 앞 자료가 답하지 못한 질문을 다음 자료로 채우는 순서로 진행했다. 자료 검색과 내용 추출, 초안 작성에는 LLM(Claude Opus 5.6)을 사용했다.

| 질문 | 찾은 자료 | 찾은 방법 |
| --- | --- | --- |
| P와 Q는 누구인가 | Huntress, ASEC | 조사의 출발점으로 주어진 자료 |
| BABYSHARK는 어떤 악성코드인가 | Unit 42 | 자료 A의 링크 |
| BabyShark를 Kimsuky의 도구로 밝힌 자료가 있는가 | 이스트시큐리티(스모크 스크린), CISA | 악성코드와 그룹 이름, 권고 번호로 검색 |
| 각 이름을 공개한 자료는 무엇인가 | Kaspersky, Cisco Talos | 보고서 제목으로 검색 |
| 두 집단을 연결하는 근거가 있는가 | ESRC 2건, 데일리시큐, Genians | 두 그룹 이름과 "연관성"으로 검색 |
| 다르게 분류하는 자료가 있는가 | Proofpoint, MITRE | 그룹 구분과 관련된 키워드로 검색 |
| 두 집단을 별개로 본 판단의 원문은 무엇인가 | MSMT | Genians 글의 인용을 추적 |
| Konni는 언제부터 그룹의 이름이 됐는가 | Unit 42 2건 (2018, 2020) | MITRE의 참고 문헌과 캠페인 이름으로 검색 |
| 두 집단이 같은 그룹일 가능성은 없는가 | Mandiant, ESET | 두 그룹 이름과 분류 관련 키워드로 검색 |
| 활동 규모는 얼마나 차이 나는가 | AhnLab, lazarus.day | 그룹별 활동 건수로 검색 |

찾은 자료는 다음 순서로 분석했다.

1. 자료마다 게시일, 지목한 행위자, 악성코드, 공격 방식, 인프라, 활동 시기를 뽑았다.
2. 자료가 직접 밝힌 내용과 여러 자료를 이어 추론한 내용을 구분했다. 예를 들어 자료 A에는 Kimsuky라는 이름이 없으므로, P를 Kimsuky로 본 것은 추론이다.
3. 같은 분석을 다시 전한 자료는 독립된 근거로 세지 않았다.
4. 두 집단을 연결하는 근거와 구분하는 근거를 나란히 놓고 비교했다.

이 방법에는 한계도 있다. 조사 초반부터 모델의 사전 지식에 따라 P를 Kimsuky로 예상하고 검색했기 때문에(2.2절), 예상에 맞는 자료가 더 잘 잡혔을 수 있다. Konni와 APT37의 연결을 다룬 Unit 42의 글은 열리지 않아 분석에 넣지 못했다.

## 2. P: Kimsuky

### 2.1 이름을 처음 공개한 자료

Kimsuky라는 이름을 처음 공개한 자료는 Kaspersky가 2013년 9월 11일에 낸 [The “Kimsuky” Operation: A North Korean APT?](https://securelist.com/the-kimsuky-operation-a-north-koreanapt/57915/)다. Kaspersky는 [보도자료](https://usa.kaspersky.com/about/press-releases/north-korea-suspected-in-cyber-espionage-attacks-against-south-korean-entities)에서 자사 연구진이 이 캠페인에 Kimsuky라는 이름을 붙였다고 밝혔다.

**이름의 유래**

공격자는 훔친 정보를 메일 계정으로 받았는데, 그 계정의 등록자 이름이 "kimsukyang"과 "Kim asdfa"였다. Kaspersky의 글은 이를 이름의 유래라고 직접 설명하지 않지만, [AhnLab](https://www.ahnlab.com/ko/contents/content-center/28102)은 Kimsuky가 이 계정 이름 "김숙향(Kimsukyang)"에서 왔다고 설명한다.

**자료의 주요 내용**

| 항목 | 내용 |
| --- | --- |
| 활동 시기 | 2013년 4월 3일 첫 징후, 5월 5일 첫 악성코드 샘플 ([보도자료](https://usa.kaspersky.com/about/press-releases/north-korea-suspected-in-cyber-espionage-attacks-against-south-korean-entities)) |
| 표적 | 한국 11곳, 중국 2곳. 세종연구소, 한국국방연구원, 통일부, 현대상선 등 |
| 악성코드 기능 | 키 입력 기록, 파일 목록 수집, HWP 문서 탈취, 원격 제어 |
| 통신 방식 | 불가리아 웹메일 mail.bg를 통해 명령을 받고 훔친 정보를 전송 |

**북한을 지목한 근거**

1. 공격자 IP 10개가 모두 중국 지린성과 랴오닝성의 네트워크에 속했다. Kaspersky는 이 지역 통신사가 북한과 연결된 회선을 유지하는 것으로 알려져 있다고 설명한다.
2. 악성코드의 컴파일 경로에 "공격", "완성"을 뜻하는 한국어 문자열이 남아 있었다.
3. 표적이 한국의 안보, 통일 관련 기관에 집중됐다.

다만 Kaspersky는 메일 계정의 등록 정보가 공격자를 확정하는 증거는 아니라고 밝혔고, 북한 배후도 유력한 가설로만 제시했다. 글 제목이 물음표로 끝나는 것도 같은 맥락으로 볼 수 있다.

이 자료에서 기억할 점은 두 가지다.

1. **Kimsuky는 처음에 그룹이 아니라 캠페인의 이름이었다.** 이후 같은 이름이 공격 그룹을 가리키는 말로 쓰였다.
2. **처음 공개된 시점과 활동을 시작한 시점은 다르다.** [CISA](https://www.cisa.gov/sites/default/files/publications/TLP-WHITE_AA20-301A_North_Korean_APT_Focus_Kimsuky.pdf)는 Kimsuky가 2012년부터 활동했을 가능성이 높다고 본다.

### 2.2 자료 A가 Kimsuky로 이어지는 근거

자료 A를 읽고 가장 먼저 든 의문은 "BABYSHARK는 누가 쓰는 악성코드인가"였다. [Huntress](https://www.huntress.com/blog/targeted-apt-activity-babyshark-is-out-for-blood)는 공격자를 북한의 지원을 받는 행위자라고만 설명하고, 그룹 이름은 밝히지 않는다.

**Unit 42만으로는 부족했다**

자료 A의 링크를 따라가면 BabyShark를 분석한 [Unit 42의 글](https://unit42.paloaltonetworks.com/new-babyshark-malware-targets-u-s-national-security-think-tanks/)이 나온다. 하지만 이 글만 보고 공격자를 Kimsuky라고 할 수는 없었다. 이유는 두 가지다.

1. Unit 42는 BabyShark를 KimJongRAT, STOLEN PENCIL과 연결했지만, Kimsuky라는 이름은 언급하지 않았다.
2. [두 번째 글](https://unit42.paloaltonetworks.com/babyshark-malware-part-two-attacks-continue-using-kimjongrat-and-pcrat/)에서는 BabyShark가 같은 조직 아래의 여러 행위자 사이에 공유됐을 가능성도 제시했다. 그렇다면 악성코드가 같다는 것만으로 공격자가 같다고 볼 수 없다.

**Kimsuky를 떠올린 출발점**

그런데도 Kimsuky를 후보로 두고 검색한 것은 자료에서 단서를 찾았기 때문이 아니다. 조사에 사용한 Claude Opus 모델이 "BabyShark는 Kimsuky의 도구로 알려져 있다"는 내용을 이미 학습한 지식으로 갖고 있었고, 이를 바탕으로 두 이름을 연관지어 검색했다.

모델의 사전 지식은 출처를 확인할 수 없으므로 근거로 쓸 수 없다. 그래서 이 추론은 가설로만 두고, 공개된 자료에서 BabyShark와 Kimsuky를 잇는 근거를 따로 찾았다.

**빈칸을 채운 근거**

| 단계 | 자료 | 확인한 내용 |
| --- | --- | --- |
| 1 | [Huntress](https://www.huntress.com/blog/targeted-apt-activity-babyshark-is-out-for-blood) | 자료 A의 공격자가 BABYSHARK를 사용했다 |
| 2 | [Unit 42](https://unit42.paloaltonetworks.com/new-babyshark-malware-targets-u-s-national-security-think-tanks/) | BabyShark의 C2 주소는 tdalpacafarm\[.\]com이다 |
| 3 | [이스트시큐리티](https://estsecurity.com/enterprise/security-center/notice/view/417?category-id=) | "스모크 스크린" 공격의 악성 문서도 같은 주소에서 유포됐다 |
| 4 | [CISA](https://www.cisa.gov/sites/default/files/publications/TLP-WHITE_AA20-301A_North_Korean_APT_Focus_Kimsuky.pdf) | Kimsuky가 BabyShark를 사용한다고 명시했다 |

가장 구체적인 연결 고리는 3단계다. 이스트시큐리티는 두 공격의 스크립트 흐름과 서버 구조도 비슷하다고 설명한다. 또한 스모크 스크린을 Kimsuky의 소행으로 분석했던 "스텔스 파워" 작전의 연장으로 보았고, 관련 악성코드에서 과거 Kimsuky 계열의 HWP 공격과 비슷한 계정(hni)도 찾았다.

Cybereason도 2020년에 Kimsuky의 인프라를 추적하다가 BabyShark와 겹치는 부분을 발견했다고 [전해진다](https://securityaffairs.com/110306/apt/kimsuky-apt-new-malware.html). 이스트시큐리티가 아닌 다른 회사에서도 비슷한 관찰이 나온 셈이다.

**자료 A의 공격과 맞는 정황**

1. **표적과 수법:** 자료 A의 공격자는 미국의 소리(VOA) 필자를 사칭해 국가안보 싱크탱크에 접근했다. CISA가 설명한 Kimsuky의 표적과 스피어피싱 수법에 맞는다.
2. **활동 시기:** 자료 A의 활동은 2021년 3월부터 2022년 2월까지 이어졌다. [Proofpoint](https://www.redhotcyber.com/wp-content/uploads/attachments/pfpt-us-tr-threat-insight-paper-triple-threat-N-Korea-aligned-TA406-steals-scams-spies.pdf)에 따르면 Kimsuky로 추적되는 활동의 하나인 TA427은 2021년 10월에도 BabyShark를 쓰고 있었다.

**판단과 한계**

이 근거를 종합해 P를 Kimsuky로 추정한다. 다만 확정할 수는 없다.

- 3단계의 근거는 2018~2019년의 BabyShark 공격에 관한 것이다. 자료 A의 C2가 Kimsuky의 인프라와 직접 겹친다는 자료는 찾지 못했다.
- Proofpoint는 TA406도 2019년에 BabyShark를 썼다고 본다. TA406은 4절에서 다룰 Konni와 이어지는 이름이므로, BabyShark만으로 두 집단을 완전히 가를 수는 없다.

## 3. Q: Konni

### 3.1 이름을 처음 공개한 자료

KONNI라는 이름을 붙여 공개한 자료는 Cisco Talos가 2017년 5월 3일에 낸 [KONNI: A Malware Under The Radar For Years](https://blog.talosintelligence.com/konni-malware-under-radar-for-years/)다. Talos는 3년 넘게 알려지지 않았던 원격제어 악성코드를 찾아 KONNI라는 이름을 붙였다고 밝혔다. 이름을 그렇게 지은 이유는 설명하지 않았다.

Talos는 캠페인 4건을 비교해 악성코드가 발전한 과정을 보여 준다.

| 시기 | 미끼 | 달라진 점 |
| --- | --- | --- |
| 2014년 | 미얀마 사원 사진 | 키 입력, 클립보드, 브라우저 정보를 훔치는 기능만 있었다 |
| 2016년 | 북한 수소폭탄을 다룬 문서 | 파일 전송과 원격 명령 실행 기능이 추가됐다 |
| 2017년 (2건) | 북한 관련 기관과 대사관의 연락처 | 화면 캡처와 시스템 정보 수집 기능이 추가됐다 |

공격자는 메일에 첨부한 .scr 파일을 열게 하고, 미끼를 보여 주는 동안 악성코드를 실행했다. C2는 무료 호스팅에 두었다.

Talos는 4건 중 3건이 북한과 관련돼 있어 공격자가 북한에 관심이 있다고 봤다. 하지만 배후가 누구인지는 지목하지 않았고, Kimsuky도 언급하지 않았다. **KONNI는 처음에 공격 그룹이 아니라 악성코드의 이름이었다.**

### 3.2 악성코드 이름에서 그룹 이름으로

자료 B는 Konni를 "공격 그룹"이라고 부른다. 악성코드의 이름이 언제부터 그룹의 이름이 됐는지 자료를 시간순으로 비교했다.

| 시기 | 자료 | Konni를 부르는 방식 |
| --- | --- | --- |
| 2017년 5월 | [Cisco Talos](https://blog.talosintelligence.com/konni-malware-under-radar-for-years/) | 악성코드 이름 |
| 2018년 9월 | [Unit 42](https://unit42.paloaltonetworks.com/unit42-new-konni-malware-attacking-eurasia-southeast-asia/) | 악성코드 계열 이름. 운영자에게는 이름을 붙이지 않음 |
| 2019년 6월 | [이스트시큐리티 ESRC](https://blog.alyac.co.kr/2347) | "코니 그룹", "APT 공격조직" |
| 2020년 1월 | [Unit 42](https://unit42.paloaltonetworks.com/the-fractured-statue-campaign-u-s-government-targeted-in-spear-phishing-attacks/) | "Konni Group" |
| 2023년 12월 | [AhnLab ASEC](https://asec.ahnlab.com/ko/59625/) (자료 B) | "Konni 공격 그룹" |

이름이 바뀐 과정은 Unit 42의 2020년 글이 직접 설명한다. Konni는 원래 원격제어 악성코드를 가리키는 말이었지만, 비슷한 활동이 하나로 묶이면서 연구자들이 그 배후의 행위자도 Konni라고 부르기 시작했다. Unit 42도 이 글에서 Konni Group이라는 이름을 사용했다.

확인한 자료 중에서는 ESRC의 2019년 글이 Konni를 그룹으로 부른 가장 이른 사례다. 다만 그 이전의 자료를 모두 확인하지는 못했으므로 최초라고 단정할 수는 없다.

이 변화를 알면 두 문장을 구분할 수 있다.

1. **"KONNI 악성코드를 사용했다"**: 공격에 쓰인 도구를 말한다.
2. **"Konni 그룹의 공격이다"**: 공격을 수행한 행위자를 말한다.

도구가 공유될 수 있으므로 첫 번째가 사실이라고 해서 두 번째도 사실인 것은 아니다. 자료 B는 두 번째를 말하면서도 근거를 적지 않았다는 점을 기억해야 한다.

### 3.3 Konni와 Kimsuky를 함께 조사한 이유

Talos의 글에는 Konni와 Kimsuky를 잇는 단서가 없다. 그런데도 두 이름을 함께 검색한 이유는 두 가지다.

1. **이 조사의 질문이 두 집단의 관계였다.** P를 Kimsuky로 추정했고 Q는 Konni였으므로, 두 이름을 함께 다룬 자료가 있는지 확인해야 했다.
2. **Konni의 배후가 비어 있었다.** Talos는 악성코드만 공개하고 행위자를 지목하지 않았다. 이후 누가 배후로 지목됐는지 찾을 필요가 있었다.

"Konni Kimsuky 연관성"으로 검색하자 [ESRC의 2019년 글](https://blog.alyac.co.kr/2347)이 나왔다. ESRC는 2019년 5월 말 암호화폐 거래소 문서로 위장한 Konni 공격을 분석하다가 Kimsuky 공격의 침해지표와 겹치는 점을 [발견했다](http://www.boannews.com/news/articleView.html?idxno=80256). 악성코드 파일과 압축 파일 암호, IP 등이 겹쳤고, ESRC는 두 조직이 "특별한 관계일 가능성이 높다"고 판단했다.

즉 두 집단의 연결은 검색하면서 세운 가정이 아니라 보안 업체가 먼저 제기한 분석이다. 다만 두 이름을 함께 검색했기 때문에 연관성을 주장하는 자료가 더 많이 나왔을 수 있다. 구체적인 근거와 반대 견해는 4절에서 비교한다.

## 4. 두 집단의 연관성을 다룬 자료

### 4.1 연결 근거: 악성코드, 공격 방식, 인프라, 활동 시기

두 집단의 연결을 가장 구체적으로 분석한 곳은 이스트시큐리티 ESRC다. ESRC의 [2019년 글](https://blog.alyac.co.kr/2347)과 [2020년 글](https://blog.alyac.co.kr/3390), [Proofpoint 보고서](https://www.redhotcyber.com/wp-content/uploads/attachments/pfpt-us-tr-threat-insight-paper-triple-threat-N-Korea-aligned-TA406-steals-scams-spies.pdf)에 나온 근거를 네 가지로 나눠 정리했다. 강도는 우연으로 겹칠 가능성을 기준으로 내가 판단한 것이다.

| 구분 | 근거 | 출처 | 강도 |
| --- | --- | --- | --- |
| 악성코드 | 양쪽의 압축 파일 안에서 같은 이름의 ChromSrch.dat가 나왔고, 압축 파일 암호와 디코딩 루틴도 일치했다 | ESRC 2019 | 강함 |
| 악성코드 | TA406이 KONNI와 BabyShark를 모두 사용했다 | Proofpoint 6쪽 | 강함 |
| 인프라 | Konni 피싱 메일의 발신 IP와 Kimsuky 공격자의 거래소 로그인 IP가 같았다 (202.168.155\[.\]156) | ESRC 2019 | 강함 |
| 인프라 | 탈륨(Kimsuky)이 쓰던 C2 서버가 Konni와도 연결됐다 | ESRC 2020 | 중간 |
| 인프라 | 양쪽의 C2가 96\[.\]lt, 16mb\[.\]com, 890m\[.\]com의 하위 주소를 사용했다 | ESRC 2019 | 약함 |
| 공격 방식 | 배치 파일의 명령이 2020년 5월 Konni 공격과 같았고, Base64 변형 방식도 비슷했다 | ESRC 2020 | 중간 |
| 활동 시기 | 겹치는 흔적이 2018년부터 2020년 사이에 모여 있다 | ESRC 2019, 2020 | 보조 |

강도를 다르게 본 이유는 다음과 같다.

1. **암호와 디코딩 루틴, IP의 일치는 우연으로 보기 어렵다.** 공격자가 직접 정하거나 사용한 값이기 때문이다.
2. **호스팅 도메인이 같다는 것은 약한 근거다.** 같은 호스팅 서비스를 서로 모르는 사람들도 쓸 수 있다. 비슷한 주소일 뿐 완전히 같은 주소도 아니었다.

자료 A와 B의 공격도 직접 비교했다. 둘 다 예약 작업과 스크립트를 사용했지만, 이는 많은 공격자가 쓰는 흔한 방식이다. 시기(2021~2022년, 2023년)와 표적(싱크탱크, 개인)도 달랐다. 따라서 **자료 A와 B를 직접 잇는 증거는 찾지 못했다.** 위의 근거는 두 사건이 아니라 두 집단의 다른 활동을 연결한다.

### 4.2 자료마다 다른 분류

겹치는 근거가 있어도 두 집단을 분류하는 방식은 자료마다 다르다. [Genians](https://www.genians.co.kr/en/blog/threat_intelligence/android)는 Konni의 표적과 인프라가 Kimsuky, APT37과 겹쳐 같은 그룹으로 분류하는 연구자도 있다고 소개한다.

**ESRC: 특별한 관계**

ESRC는 2019년에 두 조직이 "특별한 관계일 가능성이 높다"고 보았고, 2020년에는 연계 가능성이 한 단계 더 높아졌다고 판단했다. 같은 조직이라고 단정하지는 않았다.

**Proofpoint: Kimsuky라는 큰 이름 아래의 하위 그룹**

[Proofpoint](https://www.proofpoint.com/us/blog/threat-insight/triple-threat-north-korea-aligned-ta406-scams-spies-and-steals)는 TA406의 활동이 공개 자료에서 Kimsuky, Thallium, Konni Group으로 불린다고 설명한다. 이 중 Thallium은 [Kimsuky의 다른 이름](https://attack.mitre.org/groups/G0094/)이다. Kimsuky는 여러 활동을 통틀어 부르는 이름이 됐기 때문에, Proofpoint는 이를 운영자의 행동과 표적에 따라 TA406, TA408, TA427로 나눈다.

주의할 점은 Proofpoint가 Kimsuky와 Konni Group이 서로 어떤 관계인지는 설명하지 않는다는 것이다. 이 보고서에서 확인할 수 있는 것은 Konni Group으로 불리는 활동의 일부가 Kimsuky라는 큰 이름 아래에서 추적된다는 점까지다.

[DCSO](https://medium.com/@DCSO_CyTec/to-russia-with-love-assessing-a-konni-backdoored-suspected-russian-consular-software-installer-ce618ea4b8f3)도 2024년에 Konni Group(TA406)이 일반적으로 Kimsuky 계열에 속하는 것으로 여겨진다고 설명했다. 뒤에서 볼 MSMT의 구분과 대비되는 견해다.

**MSMT: 같은 상위 조직과 연결된 별개 그룹**

[MSMT 보고서](https://www.mofa.go.jp/files/100922718.pdf) 16쪽은 Kimsuky, TA408, Konni를 정찰총국 63연구소와 연결된 서로 다른 APT로 구분한다. Konni는 TA406으로도 알려져 있다고 적었다.

**MITRE: APT37과의 연결 가능성**

[MITRE ATT&CK](https://attack.mitre.org/software/S0356/)은 KONNI를 그룹이 아닌 악성코드로 등록하고, Kimsuky가 아니라 APT37과의 연결 가능성을 적었다.

**같은 TA406, 다른 위치**

| 자료 | TA406의 위치 |
| --- | --- |
| Proofpoint (2021) | Kimsuky라는 큰 이름 아래의 하위 그룹 |
| MSMT (2025) | Kimsuky와 구분되는 Konni |

같은 행위자가 한 자료에서는 Kimsuky에 포함되고, 다른 자료에서는 Kimsuky와 구분된다. Kimsuky를 넓은 묶음으로 보느냐, 하나의 그룹으로 보느냐에 따라 경계가 달라진 것으로 보인다.

### 4.3 반대 근거와 위장 가능성

4.1절의 근거를 가지고 두 집단을 같은 그룹이라고 결론 내리기 전에 따져 볼 점은 네 가지다.

**위장 가능성(False Flag)**

다른 공격자가 일부러 비슷한 흔적을 남겼을 수도 있다. [ESRC의 2020년 글](https://blog.alyac.co.kr/3390)은 우연의 일치인지 계획된 조작인지는 더 많은 연구가 필요하다고 남겼다. 다만 여러 호스트와 얽힌 기록은 짧은 기간에 정교하게 조작하기 어렵다고 보았다.

**도구 공유: 같은 도구를 썼다고 같은 공격자는 아니다**

최근의 ARTEX가 좋은 예다. ARTEX는 2026년 7월 GitHub에 공개된 AI 기반 침투 테스트 도구로, 이후 여러 공격에 악용됐다. 하지만 ARTEX를 썼다는 사실만으로 이 공격들을 한 공격자의 소행으로 묶지는 않는다.

1. [Cisco Talos](https://blog.talosintelligence.com/artex-and-beyond/)는 ARTEX를 쓴 행위자로 중국 연계 그룹과 금전을 노린 범죄 조직 등 서로 다른 여러 집단을 소개한다. 도구의 흔적은 공격자를 확정하는 증거가 아니라 보조 지표로 다뤄야 한다고도 설명한다.
2. [AhnLab](https://www.ahnlab.com/ko/contents/content-center/36305)도 ARTEX 인프라를 추적한 글에서, 확인된 자료만으로는 특정 공격 조직이 같은 인프라를 운영했다고 단정할 수 없다고 밝혔다.

BabyShark와 KONNI도 같은 기준으로 봐야 한다. Unit 42는 BabyShark가 [여러 행위자 사이에 공유됐을 가능성](https://unit42.paloaltonetworks.com/babyshark-malware-part-two-attacks-continue-using-kimjongrat-and-pcrat/)을 제시했다. 두 집단이 같은 악성코드를 썼더라도 그것만으로 같은 공격자라고 할 수는 없다.

다만 중요한 차이가 있다. ARTEX는 누구나 내려받을 수 있던 공개 도구지만, BabyShark와 KONNI는 공개 배포됐다는 자료를 찾지 못했다. 공개되지 않은 도구를 함께 썼다면 같은 공격자라는 증거는 아니어도, 두 집단 사이에 도구를 주고받을 통로가 있었을 가능성을 보여 준다.

**출처의 편중**

코드와 인프라가 겹친다는 근거는 대부분 ESRC 한 곳에서 나왔다. 데일리시큐와 보안뉴스의 기사도 같은 분석을 전한 것이므로 독립된 근거가 아니다. TA406이 KONNI와 BabyShark를 모두 썼다는 Proofpoint의 관찰이 다른 회사에서 나온 근거다.

**표적의 차이**

[MSMT 보고서](https://www.mofa.go.jp/files/100922718.pdf)는 두 집단의 주요 표적을 다르게 설명한다. Kimsuky는 주로 한국과 미국의 정부 인사, 언론인, 정책 연구자를 노렸고, Konni는 주로 러시아 정부 인사를 노렸다. 이 설명만 보면 두 집단은 서로 다른 그룹처럼 보인다.

러시아를 노린 사례로는 2021년 10월부터 12월까지 이어진 외무부 공격이 있다. 공격자는 가짜 외무부 포털, 백신 접종 등록 프로그램, 새해 인사 화면보호기를 차례로 미끼로 썼다([Black Lotus Labs](https://blog.centurylink.com/?p=13280)). 2024년 1월에는 러시아 외무부가 내부에서 쓰는 것으로 추정되는 프로그램의 설치 파일에서 KONNI가 발견됐다([DCSO](https://medium.com/@DCSO_CyTec/to-russia-with-love-assessing-a-konni-backdoored-suspected-russian-consular-software-installer-ce618ea4b8f3)).

표적이 외무부와 대사관이었다는 점에서 외교 정보를 노린 첩보 활동으로 보인다. DCSO도 북한이 러시아의 외교 계획과 목표를 확인할 필요가 있다고 평가했다. 다만 실제로 어떤 정보를 가져갔는지는 공개되지 않았다.

하지만 표적의 차이는 뚜렷하지 않다. 반대되는 사례가 양쪽에 모두 있기 때문이다.

1. **Kimsuky도 러시아를 노렸다.** 2020년 봄부터 9월까지 러시아의 항공우주·방산 기업과 국영 방산기업 로스텍이 Kimsuky의 공격 대상이 됐다([Meduza](https://meduza.io/en/news/2020/10/19/north-korean-hacker-group-attacked-targets-inside-russia)).
2. **Konni도 한국을 노렸다.** 자료 B가 그 사례다.

두 집단의 표적은 한국과 러시아에서 모두 겹친다. 따라서 표적만으로 두 집단을 가르거나 하나로 묶을 수는 없다.

### 4.4 공개된 활동 규모 비교

실제 공격 횟수는 알 수 없으므로, 같은 곳에서 집계한 공개 자료의 수를 비교했다.

| 집계 | Kimsuky | Konni | 차이 |
| --- | --- | --- | --- |
| [AhnLab](https://download.ahnlab.com/global/brochure/2025_Threat_Analysis_2026_Predictions_en.pdf) 공개 활동 (2024년 10월~2025년 9월) | 27건 | 6건 (월별 수치를 더한 값) | 4.5배 |
| lazarus.day 관련 보고서 (2026년 12월 29일 확인) | [669건](https://lazarus.day/actors/kimsuky/) | [155건](https://lazarus.day/actors/konni/) | 약 4.3배 |

두 집계 모두에서 Kimsuky가 4배 이상 많다. 다만 이 수치는 조직의 크기가 아니라 공개 자료에 등장한 정도를 보여 준다.

1. lazarus.day는 여러 업체의 보고서를 모은 사이트로, 집계 방식은 설명하지 않는다.
2. AhnLab도 공개 횟수가 적다고 활동이 적다고 단정할 수 없다고 밝혔다.
3. Konni의 활동이 Kimsuky로 분류된 자료도 있어, 실제 차이는 다를 수 있다.

## 5. 두 집단은 어떤 관계인가 (내 의견)

나는 **Konni가 Kimsuky의 하위 그룹**이라고 본다. 처음에는 다르게 판단했지만, 두 그룹의 활동 규모를 비교한 뒤 결론을 바꿨다.

### 처음 내린 결론

처음에는 Kimsuky와 Konni가 **같은 상위 조직 아래에 있는 별개의 그룹**이라고 보았다. 근거는 세 가지였다.

1. **같은 상위 조직과 연결된다.** [MSMT 보고서](https://www.mofa.go.jp/files/100922718.pdf)는 두 그룹을 모두 정찰총국 63연구소와 연결한다.
2. **서로 가까운 관계다.** ESRC는 악성코드와 IP가 겹치는 사례를 찾았고, Proofpoint는 TA406이 KONNI와 BabyShark를 모두 썼다고 밝혔다. 도구나 인프라를 주고받을 통로가 있었던 것으로 보인다.
3. **그래도 구분된다.** MSMT뿐 아니라 [Mandiant](https://services.google.com/fh/files/misc/apt43-report-en.pdf)와 [ESET](https://web-assets.eset.com/fileadmin/ESET/IL/APT_Activity_Report_Q4_2024-Q1_2025.pdf)도 둘을 따로 추적한다. ESET에 따르면 Konni는 세금이나 경찰을 사칭한 일반적인 피싱 메일과 해킹한 웹 서버를 쓰고, Kimsuky는 대상에 맞춘 메일과 클라우드 서비스를 쓴다.

### 결론을 바꾼 이유

결론을 바꾼 계기는 4.4절에서 비교한 활동 규모다. 두 집계 모두에서 Kimsuky가 Konni보다 4배 이상 많았다. 같은 상위 조직 아래의 별개 그룹이었다면 규모가 이렇게까지 차이 나지는 않았을 것이라고 생각했다. 집계 방식의 영향도 있겠지만, 큰 그룹과 그 아래의 작은 그룹으로 보는 편이 더 자연스럽다.

규모만으로 상하 관계를 입증할 수는 없다. 그래서 4.2절의 분류도 함께 고려했다. Proofpoint는 Konni Group으로 불리는 활동의 일부를 Kimsuky라는 큰 이름 아래에서 추적하고, DCSO도 Konni Group이 일반적으로 Kimsuky 계열로 여겨진다고 설명했다.

### 최종 결론

**Konni는 Kimsuky의 하위 그룹이라고 본다.** 처음에 든 근거 중 앞의 두 가지는 이 결론과도 맞는다. 하위 그룹이라면 상위 조직이 같고, 도구와 인프라를 공유하는 것도 자연스럽다. 세 번째 근거인 운영 방식의 차이도 Konni가 Kimsuky 안에서 독자적으로 움직이는 그룹이라면 설명할 수 있다.

### 동일한 그룹일 가능성은 없는가

두 이름이 아예 같은 그룹을 가리킬 가능성도 검토했다. 암호와 디코딩 루틴, IP가 일치했고, Konni를 Kimsuky 계열로 분류하는 자료도 있기 때문이다. 하지만 다음 이유로 **동일한 그룹은 아니라고 판단했다.**

1. **둘을 따로 추적하는 곳이 여럿이다.** Mandiant, ESET, MSMT가 모두 두 그룹을 구분한다.
2. **운영 방식이 다르다.** ESET은 피싱 메일과 C2 서버를 쓰는 방식에서 차이를 확인했다.
3. **겹치는 흔적은 공유로도 설명된다.** 같은 도구와 인프라를 함께 썼다면 그룹이 달라도 같은 흔적이 남는다.

두 그룹이 완전히 같다고 입증한 자료도 찾지 못했다. 다만 공개 자료만으로 내린 판단이므로 가능성이 전혀 없다는 뜻은 아니다.

### 상위 조직이 될 수 있는 후보

| 후보 | Kimsuky | Konni | 판단 |
| --- | --- | --- | --- |
| 정찰총국 63연구소 | 연결됨 ([MSMT](https://www.mofa.go.jp/files/100922718.pdf)) | 연결됨 ([MSMT](https://www.mofa.go.jp/files/100922718.pdf)) | 가장 유력 |
| 정찰총국 전체 | 소속으로 명시됨 ([미국 재무부](https://home.treasury.gov/news/press-releases/jy1938)) | 63연구소를 통해 연결 | 범위가 넓음 |
| 국가보위성(MSS) | 근거를 찾지 못함 | APT37을 거친 간접 가능성 | 약함 |

정찰총국은 북한의 주요 해외 정보기관이다. 한국 정부는 2025년 9월 이 기관이 [정찰정보총국으로 확대 개편된 것으로 추정](https://www.newsis.com/view/NISX20250915_0003329195)했다. 다만 Lazarus와 Andariel도 정찰총국 계열로 분류되므로, 정찰총국 소속이라는 사실만으로 Kimsuky와 Konni가 특별히 가깝다고 할 수는 없다. 두 그룹을 더 좁게 묶는 63연구소가 가장 유력한 이유다.

국가보위성은 간접적인 후보다. [Mandiant](https://cloud.google.com/blog/topics/threat-intelligence/north-korea-cyber-structure-alignment-2023)는 APT37을 국가보위성과 가까운 그룹으로 본다. MITRE가 KONNI와 APT37의 연결 가능성을 적었지만, Konni를 국가보위성과 직접 연결한 자료는 찾지 못했다.

### 이 의견의 한계

- 두 그룹의 상위 조직이 같다는 근거는 MSMT 보고서 한 곳에서 나왔고, 해당 부분에는 기술적 근거가 제시되지 않았다.
- 두 그룹이 얼마나 가까운지는 의견이 갈린다. ESRC는 특별한 관계일 가능성이 높다고 보았지만, Mandiant는 KONNI를 쓰는 활동과 APT43(Kimsuky)의 연결이 약하다고 판단했다.
- 활동 규모는 공개 자료에 등장한 횟수를 비교한 것이다. 별개의 그룹이라도 규모는 다를 수 있으므로, 이 차이는 하위 그룹이라는 직접 증거가 아니다.
- 최종 결론과 다르게 보는 자료도 있다. MSMT는 두 그룹을 서로 다른 APT로 구분하고, Mandiant는 KONNI를 쓰는 활동을 별개 그룹의 활동으로 보았다. 활동 규모를 비교할 때 쓴 [AhnLab 보고서](https://download.ahnlab.com/global/brochure/2025_Threat_Analysis_2026_Predictions_en.pdf)도 Kimsuky와 Konni를 따로 소개했고, Kimsuky의 하위 그룹으로 든 이름에 Konni는 없었다.

## 6. 새로 알게 된 점과 남은 질문

**새로 알게 된 점**

이번 조사에서 새로 알게 된 점은 두 가지다.

1. **새로운 자료를 보면 결론도 바뀔 수 있다.** 처음에는 두 집단을 별개의 그룹으로 보았지만, 활동 규모를 비교한 뒤 Konni가 Kimsuky의 하위 그룹이라고 판단을 바꿨다. 같은 TA406도 자료마다 위치가 달랐다. 공격자의 관계는 한 번에 확정하는 것이 아니라, 근거가 쌓일 때마다 다시 판단해야 한다.
2. **공격자는 어떤 방식으로든 흔적을 남긴다.** 이번 조사에서도 C2 주소, 발신 IP, 압축 파일 암호 같은 흔적이 서로 다른 공격을 잇는 단서가 됐다.

특히 APT처럼 오랫동안 지속해서 공격하는 집단은 공격 횟수가 많아질수록 노출될 가능성도 커진다고 생각한다. 공격할 때마다 새로운 흔적이 생기고, 같은 도구나 인프라를 다시 쓰면 이전 공격과 연결될 수 있기 때문이다. BabyShark의 C2 주소도 다른 공격을 분석한 자료에 다시 등장해, P를 Kimsuky로 추정하는 단서가 됐다.

다만 흔적이 드러났다고 공격자가 바로 밝혀지는 것은 아니다. 4.3절에서 본 것처럼 도구를 공유했거나 일부러 흔적을 위장했을 수도 있다.

**아직 답을 찾지 못한 점**

1. **당시 정세가 러시아 외무부 공격에 영향을 줬는가.** 공격이 이어진 2021년 10~12월은 러시아와 중국이 [대북 제재 완화 결의안](https://www.armscontrol.org/act/2021-12/news/china-russia-propose-north-korea-sanctions-relief)을 안보리에 돌리고, [2022년 1월 미러 협상](https://www.themoscowtimes.com/2022/01/11/us-russian-security-talks-what-we-know-a76006)을 앞둔 시기였다. 시기는 겹치지만, 이 사건들이 공격의 이유였다는 근거는 찾지 못했다.

## 참고 자료

1. [Targeted APT Activity: BABYSHARK Is Out for Blood](https://www.huntress.com/blog/targeted-apt-activity-babyshark-is-out-for-blood), Huntress, 2022-03-01 (벤더 자료, 자료 A)
2. [개인정보 유출 관련 내용으로 위장한 피싱 메일 유포 (Konni)](https://asec.ahnlab.com/ko/59625/), AhnLab ASEC, 2023-12-06 (벤더 자료, 자료 B)
3. [The “Kimsuky” Operation: A North Korean APT?](https://securelist.com/the-kimsuky-operation-a-north-koreanapt/57915/), Kaspersky, 2013-09-11 (벤더 자료)
4. [New BabyShark Malware Targets U.S. National Security Think Tanks](https://unit42.paloaltonetworks.com/new-babyshark-malware-targets-u-s-national-security-think-tanks/), Unit 42, 2019-02-22 (벤더 자료)
5. [AA20-301A: North Korean APT Focus: Kimsuky](https://www.cisa.gov/sites/default/files/publications/TLP-WHITE_AA20-301A_North_Korean_APT_Focus_Kimsuky.pdf), CISA, 2020-10-27
6. [KONNI: A Malware Under The Radar For Years](https://blog.talosintelligence.com/konni-malware-under-radar-for-years/), Cisco Talos, 2017-05-03 (벤더 자료)
7. [APT 캠페인 ‘Konni’ & ‘Thallium(Kimsuky)’ 조직의 공통점 발견](https://blog.alyac.co.kr/2347), 이스트시큐리티 ESRC, 2019-06-10 (벤더 자료)
8. [탈륨(김수키)과 코니 APT 그룹의 연관관계 분석 Part3](https://blog.alyac.co.kr/3390), 이스트시큐리티 ESRC, 2020-11-22 (벤더 자료)
9. [北 후원 추정 해킹조직, '탈륨(김수키)'과 '코니' 연관관계](https://www.dailysecu.com/news/articleView.html?idxno=117108), 데일리시큐, 2020-11-23
10. [Triple Threat: North Korea-Aligned TA406 Scams, Spies, and Steals](https://www.proofpoint.com/us/blog/threat-insight/triple-threat-north-korea-aligned-ta406-scams-spies-and-steals), Proofpoint, 2021-11-18 (벤더 자료, [보고서 PDF 사본](https://www.redhotcyber.com/wp-content/uploads/attachments/pfpt-us-tr-threat-insight-paper-triple-threat-N-Korea-aligned-TA406-steals-scams-spies.pdf))
11. [MSMT/2025/2 보고서](https://www.mofa.go.jp/files/100922718.pdf), 다자제재모니터링팀(MSMT), 2025-10-22, 16쪽
12. [State-Sponsored Remote Wipe Tactics Targeting Android Devices](https://www.genians.co.kr/en/blog/threat_intelligence/android), Genians, 2025-11-10 (벤더 자료)
13. [KONNI, Software S0356](https://attack.mitre.org/software/S0356/), MITRE ATT&CK
14. [North Korea Suspected in Cyber-espionage Attacks Against South Korean Entities](https://usa.kaspersky.com/about/press-releases/north-korea-suspected-in-cyber-espionage-attacks-against-south-korean-entities), Kaspersky 보도자료, 2013-09-12 (벤더 자료)
15. [Kimsuky의 귀환, 이번 타깃은?](https://www.ahnlab.com/ko/contents/content-center/28102), AhnLab, 2019-03-04 (벤더 자료)
16. [BabyShark Malware Part Two: Attacks Continue Using KimJongRAT and PCRat](https://unit42.paloaltonetworks.com/babyshark-malware-part-two-attacks-continue-using-kimjongrat-and-pcrat/), Unit 42, 2019-04-26 (벤더 자료)
17. [한ㆍ미 겨냥 APT 캠페인 '스모크 스크린(Smoke Screen)' 실체 분석](https://estsecurity.com/enterprise/security-center/notice/view/417?category-id=), 이스트시큐리티, 2019-04-17 (벤더 자료)
18. [North Korea-Linked APT Group Kimsuky spotted using new malware](https://securityaffairs.com/110306/apt/kimsuky-apt-new-malware.html), Security Affairs, 2020-11-02 (Cybereason 분석을 전한 기사)
19. [New KONNI Malware attacking Eurasia and Southeast Asia](https://unit42.paloaltonetworks.com/unit42-new-konni-malware-attacking-eurasia-southeast-asia/), Unit 42, 2018-09-27 (벤더 자료)
20. [The Fractured Statue Campaign: U.S. Government Agency Targeted in Spear-Phishing Attacks](https://unit42.paloaltonetworks.com/the-fractured-statue-campaign-u-s-government-targeted-in-spear-phishing-attacks/), Unit 42, 2020-01-23 (벤더 자료)
21. [정체불명의 공격조직 코니, 김수키와의 연관성 밝혀지나](http://www.boannews.com/news/articleView.html?idxno=80256), 보안뉴스, 2019-06-10 (ESRC 분석을 전한 기사)
22. [ARTEX and beyond: AI-enabled penetration testing platforms](https://blog.talosintelligence.com/artex-and-beyond/), Cisco Talos, 2026-11-13 (벤더 자료)
23. [ARTEX 인프라 추적: 실제 공격 활동 정황 포착](https://www.ahnlab.com/ko/contents/content-center/36305), AhnLab, 2026-10-12 (벤더 자료)
24. [Kimsuky, Group G0094](https://attack.mitre.org/groups/G0094/), MITRE ATT&CK
25. [New Konni Campaign Kicks Off the New Year by Targeting Russian Ministry of Foreign Affairs](https://blog.centurylink.com/?p=13280), Black Lotus Labs (벤더 자료)
26. [To Russia With Love: Assessing a KONNI-Backdoored Suspected Russian Consular Software Installer](https://medium.com/@DCSO_CyTec/to-russia-with-love-assessing-a-konni-backdoored-suspected-russian-consular-software-installer-ce618ea4b8f3), DCSO CyTec, 2024-02-21 (벤더 자료)
27. [China, Russia Propose North Korea Sanctions Relief](https://www.armscontrol.org/act/2021-12/news/china-russia-propose-north-korea-sanctions-relief), Arms Control Association, 2021-12
28. [U.S.-Russian Security Talks: What We Know](https://www.themoscowtimes.com/2022/01/11/us-russian-security-talks-what-we-know-a76006), The Moscow Times, 2022-01-11
29. [North Korean hacker group attacked targets inside Russia](https://meduza.io/en/news/2020/10/19/north-korean-hacker-group-attacked-targets-inside-russia), Meduza, 2020-10-19
30. [Kimsuky 제재 발표 (jy1938)](https://home.treasury.gov/news/press-releases/jy1938), 미국 재무부, 2023-11-30
31. [Assessed Cyber Structure and Alignments of North Korea in 2023](https://cloud.google.com/blog/topics/threat-intelligence/north-korea-cyber-structure-alignment-2023), Mandiant, 2023-10-10 (벤더 자료)
32. [정부 "북 정찰총국, '정찰정보총국'으로 확대개편 추정"](https://www.newsis.com/view/NISX20250915_0003329195), 뉴시스, 2025-09-15
33. [APT43 보고서](https://services.google.com/fh/files/misc/apt43-report-en.pdf), Mandiant, 2023, 10쪽 (벤더 자료)
34. [APT Activity Report Q4 2024–Q1 2025](https://web-assets.eset.com/fileadmin/ESET/IL/APT_Activity_Report_Q4_2024-Q1_2025.pdf), ESET, 2025, 18쪽 (벤더 자료)
35. [2025 Threat Landscape 2026 Outlook](https://download.ahnlab.com/global/brochure/2025_Threat_Analysis_2026_Predictions_en.pdf), AhnLab, 2025-12 (벤더 자료)
36. lazarus.day의 [Kimsuky](https://lazarus.day/actors/kimsuky/), [Konni](https://lazarus.day/actors/konni/) 항목, 2026-12-29 확인
