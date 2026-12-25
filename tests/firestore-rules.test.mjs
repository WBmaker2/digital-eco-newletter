// 앱은 더 이상 Firestore를 쓰지 않으므로, 예전 학급 게시판이 완전히 닫혀 있는지 확인합니다.
// 실행: npx -y firebase-tools@14 emulators:exec --only firestore --project demo-eco-newsletter "node --test tests/firestore-rules.test.mjs"
// firestore.rules에 있던 예전 교사 UID는 저장소 기록에 공개되어 있어, 그 계정도 거부되는지 확인합니다.
import assert from "node:assert/strict";
import { before, test } from "node:test";

const HOST = process.env.FIRESTORE_EMULATOR_HOST;
if (!HOST) throw new Error("Firestore 에뮬레이터 안에서 실행해 주세요. (파일 위쪽의 실행 명령 참고)");

const PROJECT = process.env.GCLOUD_PROJECT || "demo-eco-newsletter";
const DOCUMENTS = `http://${HOST}/v1/projects/${PROJECT}/databases/(default)/documents`;
const REPORTS = `${DOCUMENTS}/classes/green-earth-class/reports`;
const FORMER_TEACHER_UID = "YgmdJI5bqXMOjIxQ1prGtwbmML53";

const string = (stringValue) => ({ stringValue });
const time = (timestampValue) => ({ timestampValue });
const now = "2026-08-01T00:00:00Z";
// 예전 규칙의 형식 검사를 통과하는 기사
const validReport = {
  fields: {
    themeId: string("acid-rain"),
    themeTitle: string("산성비와 숲 파괴"),
    themeShort: string("산성비"),
    themeColor: string("green"),
    headline: string("시험용 기사"),
    reporter: string("시험 기자"),
    body: string("시험용 본문"),
    imageUrl: string(""),
    caption: string("시험용 설명"),
    classCode: string("green-earth-class"),
    clientId: string("test-client"),
    createdAt: time(now),
    createdAtClient: string(now),
    updatedAt: time(now)
  }
};

function emulatorToken(uid) {
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const issuedAt = Math.floor(Date.now() / 1000);
  return `${encode({ alg: "none", typ: "JWT" })}.${encode({
    iss: `https://securetoken.google.com/${PROJECT}`,
    aud: PROJECT,
    sub: uid,
    user_id: uid,
    iat: issuedAt,
    exp: issuedAt + 3600,
    firebase: { sign_in_provider: "password", identities: {} }
  })}.`;
}

async function request(method, url, { token, body } = {}) {
  const response = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });
  await response.text();
  return response.status;
}

before(async () => {
  // "owner"는 에뮬레이터에서 규칙을 건너뛰는 관리자 토큰입니다.
  const status = await request("PATCH", `${REPORTS}/old-report`, { token: "owner", body: validReport });
  assert.equal(status, 200);
});

const visitors = [
  ["로그인하지 않은 방문자", undefined],
  ["예전 교사 계정", emulatorToken(FORMER_TEACHER_UID)]
];

for (const [name, token] of visitors) {
  test(`${name}: 예전 기사를 열 수 없다`, async () => {
    assert.equal(await request("GET", `${REPORTS}/old-report`, { token }), 403);
  });

  test(`${name}: 예전 기사 목록을 볼 수 없다`, async () => {
    assert.equal(await request("GET", REPORTS, { token }), 403);
  });

  test(`${name}: 새 기사를 올릴 수 없다`, async () => {
    assert.equal(await request("POST", REPORTS, { token, body: validReport }), 403);
  });

  test(`${name}: 예전 기사를 고칠 수 없다`, async () => {
    assert.equal(await request("PATCH", `${REPORTS}/old-report`, { token, body: validReport }), 403);
  });

  test(`${name}: 예전 기사를 지울 수 없다`, async () => {
    assert.equal(await request("DELETE", `${REPORTS}/old-report`, { token }), 403);
  });

  test(`${name}: 다른 경로도 읽을 수 없다`, async () => {
    assert.equal(await request("GET", `${DOCUMENTS}/other/item`, { token }), 403);
  });
}
