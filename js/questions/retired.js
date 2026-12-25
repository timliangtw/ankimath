// 已刪除題目的退役編號（家長後台維護）
// 編號留空、永遠不重用：loader 跳過這些編號，不算漏題、不跳警告。
// 格式：{ brother: ['q050'], sister: [] }
export const RETIRED = {
    brother: ['q094'], // q094 候選題待家長確認，先留空避免漏題警告；確認上線時移除此項
    sister: []
};

export default RETIRED;
