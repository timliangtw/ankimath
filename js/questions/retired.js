// 已刪除題目的退役編號（家長後台維護）
// 編號留空、永遠不重用：loader 跳過這些編號，不算漏題、不跳警告。
// 格式：{ brother: ['q098', 'q100', 'q101', 'q103'], sister: [] }
export const RETIRED = {
    brother: ['q098', 'q100', 'q101', 'q103'],
    sister: []
};

export default RETIRED;
