# 주니어 백엔드 개발자가 반드시 알아야 할 실무 지식 스터디

> 「주니어 백엔드 개발자가 반드시 알아야 할 실무 지식」(최범균, 한빛미디어)을 읽는 스터디입니다.
>
> 매주 한 챕터씩 발표하고, 나머지는 그 챕터를 응용한 내용을 공유합니다.

---

## 💫 진행 방식

- 매주 정해진 분량을 미리 읽어 옵니다.
- 챕터마다 발표자 1명이 내용을 정리해 발표합니다.
- 나머지 스터디원은 챕터 내용을 자기 업무나 관심사에 연결해 본 것을 자유롭게 공유합니다. (예: 실무 사례, 간단한 실험, AI 답변 검증)
- 이후 궁금한 점을 함께 이야기합니다.
- 발표자는 책 정리를, 나머지는 응용 내용을 스터디 당일(목) 저녁 8시 전까지 `WeekNN/이름.md`로 PR을 올리면 제출로 인정됩니다.

---

## 📝 PR 올리는 법

- 자기 이름 브랜치에서 작업하고, `main`으로 PR을 올립니다. (예: `sohui` → `main`)
- 파일은 `WeekNN/이름.md` 한 개입니다. (예: `Week01/소희.md`)
- PR 제목은 `[WeekNN] 이름`으로 씁니다. (예: `[Week01] 최소희`)
- PR 본문은 템플릿이 자동으로 채워지니 빈칸만 채웁니다.
- 제출 여부는 PR에 들어 있는 `WeekNN/이름.md` 파일로 확인합니다. 파일 이름의 `이름`은 매주 같게 씁니다.

```bash
git checkout -b sohui          # 처음 한 번만
git pull origin main           # 매주 시작할 때
# Week01/소희.md 작성
git add Week01/소희.md
git commit -m "[Week01] 최소희"
git push origin sohui
# GitHub에서 sohui → main 으로 PR 생성
```

---

## 📅 커리큘럼 일정

> **진행 기간**: 2027.01.07 ~ 2027.03.04
>
> **진행 시간**: 매주 목요일 
>

| **주차** | **주제** | **발표자** | **내용** | **날짜** |
| --- | --- | --- | --- | --- |
| 1주차 | 들어가며 / 느려진 서비스, 어디부터 봐야 할까 | 최소희 | 1, 2장 | 01/07 (목) |
| 2주차 | 성능을 좌우하는 DB 설계와 쿼리 | 강병국 | 3장 | 01/14 (목) |
| 3주차 | 외부 연동이 문제일 때 살펴봐야 할 것들 | 남궁선아 | 4장 | 01/21 (목) |
| 4주차 | 비동기 연동, 언제 어떻게 써야 할까 | 김민지 | 5장 | 01/28 (목) |
| 5주차 | 동시성, 데이터가 꼬이기 전에 잡아야 한다 | 김다은 | 6장 | 02/04 (목) |
| 6주차 | IO 병목, 어떻게 해결하지 | 최소희 | 7장 | 02/11 (목) |
| 7주차 | 실무에서 꼭 필요한 보안 지식 | 강병국 | 8장 | 02/18 (목) |
| 8주차 | 서버 지식 / 네트워크 기초 | 남궁선아 (9장), 김민지 (10장) | 9, 10장 | 02/25 (목) |
| 9주차 | 자주 쓰는 서버 구조와 설계 패턴 + 회고 | 김다은 | 11장, 부록 A~C | 03/04 (목) |

---

## ✅ 규칙

- 불가피하게 **불참**하거나 **지각**할 경우, 스터디장(최소희)에게 **최소 2주 전**에 알립니다.
- 회사 내부 정보(코드, 수치, 장애 내용, 고객 정보)는 레포에 올리지 않습니다. 사례는 일반화해서 작성합니다.

---

## 💸 보증금과 벌금

- 시작할 때 보증금 **30,000원**을 내고, 벌금은 보증금에서 차감합니다.
- 스터디 당일(목) 저녁 8시 전까지 `WeekNN/이름.md` PR을 올리지 않으면 **3,000원**이 차감됩니다.
- 지각은 **3,000원**, 무단결석은 **5,000원**이 차감되며, 스터디장이 직접 기록합니다.
- 미제출은 매주 목요일 저녁 8시 마감 직후 GitHub Actions가 자동으로 확인해 [FINES.md](./FINES.md)에 기록하고, 사람별 잔액을 계산합니다.
- 잔액은 스터디 중 마이너스가 될 수 있습니다.
- 책 한 권이 끝나면 보증금을 정산합니다. 각자 낸 벌금은 본인을 뺀 나머지 스터디원이 똑같이 나눠 받고(10원 단위 아래는 버리고, 남은 금액은 다음 정산에 보탭니다), 보증금을 30,000원으로 다시 맞춥니다. 30,000원보다 적으면 그만큼 충전하고, 많으면 그만큼 돌려받습니다.
- 정산표는 Actions의 `보증금 정산` 워크플로를 실행하면 [SETTLEMENT.md](./SETTLEMENT.md)로 만들어집니다.
  - 예) 4명 중 A 벌금 6,000원, B 벌금 3,000원 → A는 B의 벌금에서 1,000원을 받아 25,000원이 되어 5,000원 충전, B는 A의 벌금에서 2,000원을 받아 29,000원이 되어 1,000원 충전, C·D는 3,000원씩 받아 33,000원이 되어 3,000원씩 환급

---

## 🧑‍💻 스터디원

<table>
<tr height="120px">
<td align="center">
<a href="https://github.com/huisso97"><img height="100px" width="100px" src="https://github.com/huisso97.png"/></a>
<br />
<a href="https://github.com/huisso97">최소희</a>
</td>
<td align="center">
<a href="https://github.com/kang-byeongguk"><img height="100px" width="100px" src="https://github.com/kang-byeongguk.png"/></a>
<br />
<a href="https://github.com/kang-byeongguk">강병국</a>
</td>
<td align="center">
<a href="https://github.com/whewchews"><img height="100px" width="100px" src="https://github.com/whewchews.png"/></a>
<br />
<a href="https://github.com/whewchews">남궁선아</a>
</td>
<td align="center">
<a href="https://github.com/minjidev"><img height="100px" width="100px" src="https://github.com/minjidev.png"/></a>
<br />
<a href="https://github.com/minjidev">김민지</a>
</td>
<td align="center">
<a href="https://github.com/dani1552"><img height="100px" width="100px" src="https://github.com/dani1552.png"/></a>
<br />
<a href="https://github.com/dani1552">김다은</a>
</td>
</tr>
</table>
