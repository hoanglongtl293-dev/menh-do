// Thế giới mẫu nguyên gốc, để chơi thử khi chưa nạp truyện.
window.DEMO = {
  id: 'mau-van-son', demo: true, title: 'Vạn Sơn Ký', genre: 'Tiên hiệp', era: 'cổ trang', cover: { place: 'tông môn', time: 'bình minh' },
  tagline: 'Mỗi ngọn núi giữ một cái tên đã mất. Ai gọi đúng tên, núi sẽ mở.',
  summary: 'Vạn Sơn là lục địa của chín nghìn ngọn núi biết ngủ. Người tu hành không hấp thụ linh khí từ trời mà xin từ núi, bằng cách tìm ra tên thật của nó. Ba trăm năm trước, kẻ mang hiệu Vô Danh Khách gọi tên cùng lúc bảy ngọn núi, khiến chúng thức dậy bỏ đi, để lại Hoang Mạc Thất Sơn. Từ đó các tông môn giữ kín danh sách tên núi, lấy nó làm quyền lực. Nay núi lại bắt đầu tự tỉnh, và không ai biết vì sao.',
  tone: 'Ngôi kể chậm rãi, giàu hình ảnh sông núi, hài hước kín đáo; đối thoại ngắn, có ẩn ý; xưng hô cổ trang: tại hạ, sư huynh, các hạ, ta – ngươi.',
  rules: ['Gọi đúng tên thật của núi thì mượn được lực của núi; gọi sai thì bị núi lấy đi một ký ức.', 'Mỗi người cả đời chỉ kết khế với tối đa ba ngọn núi.', 'Tên núi viết ra giấy sẽ phai sau một đêm, chỉ truyền được bằng miệng.', 'Người mất quá nhiều ký ức sẽ hóa thành Thạch Nhân, đứng bất động mãi mãi.', 'Trong thành trì cấm gọi tên núi; kẻ phạm bị Tuần Sơn Vệ bắt giữ.'],
  powers: { name: 'Sơn Khế', ranks: ['Phàm nhân', 'Thính Sơn', 'Khấu Sơn', 'Khai Sơn', 'Kết Khế', 'Di Sơn', 'Vô Danh'] },
  stats: [{ n: 'Căn cốt', d: 'Thể lực, sức chịu đựng, sức đánh' }, { n: 'Thân pháp', d: 'Nhanh nhẹn, ẩn nấp, né tránh' }, { n: 'Ngộ tính', d: 'Học hỏi, hiểu tên núi, giải đố' }, { n: 'Tâm cơ', d: 'Thuyết phục, lừa gạt, đọc lòng người' }, { n: 'Cơ duyên', d: 'May mắn, gặp kỳ ngộ' }],
  factions: [{ n: 'Thanh Tiêu Tông', d: 'Tông môn lớn nhất, giữ 412 tên núi, đạo mạo nhưng đầy tranh đoạt.' }, { n: 'Tuần Sơn Vệ', d: 'Quan binh của triều đình, săn lùng người gọi tên trái phép.' }, { n: 'Chợ Quên', d: 'Chợ đêm mua bán ký ức, mỗi tháng đổi chỗ một lần.' }, { n: 'Thạch Lâm Giáo', d: 'Thờ Thạch Nhân, tin rằng hóa đá là giác ngộ.' }],
  places: [{ n: 'Thanh Tiêu Phong', d: 'Chủ phong với 999 bậc đá, mỗi bậc khắc tên một đệ tử đã hóa đá.', k: 'tông môn' }, { n: 'Trấn Hạ Vân', d: 'Trấn nhỏ dưới chân núi, nơi tin tức và rượu mơ đều rẻ.', k: 'thành cổ' }, { n: 'Hoang Mạc Thất Sơn', d: 'Bảy hố khổng lồ nơi núi từng đứng.', k: 'hoang mạc' }, { n: 'Động Hồi Âm', d: 'Hang động trả lại lời nói của người từng đi qua.', k: 'hang động' }],
  people: [
    { n: 'Lục Thanh Hoài', role: 'Đại đệ tử Thanh Tiêu Tông', d: 'Lịch thiệp, kiếm thuật vô song, đang giấu việc mình đã quên mặt mẹ.', look: { gender: 'nam', hair: 'búi cao', fringe: 'rẽ lệch', eyes: 'phượng', outfit: 'đạo bào', color: '#e7eef0', trim: '#2f8f83', extras: ['trâm cài', 'kiếm sau lưng'] } },
    { n: 'Tạ Vân Khê', role: 'Chủ sạp ở Chợ Quên', d: 'Mua ký ức đẹp, bán lại với giá cắt cổ, không bao giờ nói dối nhưng hay bỏ lửng.', look: { gender: 'nữ', hair: 'dài xõa', fringe: 'rẽ giữa', eyes: 'sắc', outfit: 'hán phục nữ', color: '#c8432f', trim: '#f2ede2', extras: ['khuyên tai', 'hoa cài'] } },
    { n: 'Lão Mạnh', role: 'Người quét bậc đá', d: 'Quét 999 bậc suốt sáu mươi năm, biết nhiều tên núi hơn cả chưởng môn.', look: { gender: 'nam', age: 'lão niên', hair: 'búi cao', fringe: 'vuốt ngược', hairColor: '#e4e4ea', eyes: 'hiền', outfit: 'áo vải', color: '#8a8f99', extras: ['râu dài'] } },
    { n: 'Hạ Lan Dạ', role: 'Thiếu chủ Thạch Lâm Giáo', d: 'Nửa bàn tay đã hóa đá, cười nhiều hơn mức cần thiết.', look: { gender: 'nam', hair: 'dài xõa', fringe: 'mái thưa', hairColor: '#d9dce4', eyes: 'sắc', eyeColor: '#3c8f86', outfit: 'áo choàng trùm', color: '#2b3540', trim: '#9fc9c1' } }],
  arcs: [{ n: 'Ngày thu đồ đệ', d: 'Thanh Tiêu Tông mở cổng thu đệ tử, ba nghìn người leo bậc đá.' }, { n: 'Đêm núi Kê Minh thức giấc', d: 'Một ngọn núi nhỏ tự đứng dậy giữa đêm, trấn Hạ Vân hỗn loạn.' }, { n: 'Phiên Chợ Quên tháng Bảy', d: 'Có kẻ rao bán ký ức của chính Vô Danh Khách.' }],
  names: { ho: ['Trần', 'Lục', 'Tạ', 'Cố', 'Thẩm', 'Hạ', 'Mộ', 'Yến', 'Giang', 'Ninh'], nam: ['Vô Trần', 'Tử An', 'Kinh Vũ', 'Bắc Thần', 'Trường Phong', 'Minh Viễn'], nu: ['Tịch Nhan', 'Vãn Tình', 'Thu Thủy', 'Nhược Tuyết', 'Lam Yên', 'Sơ Hạ'] },
  rolls: {
    origins: [
      { n: 'Con nhà đốn củi', d: 'Lớn lên bên sườn núi, nghe tiếng núi thở trước khi biết nói.', r: 1, mod: { 'Căn cốt': 2 }, item: 'Rìu cùn của cha', k: 'rừng', o: 'áo vải' },
      { n: 'Tiểu nhị quán trọ', d: 'Bưng trà ở trấn Hạ Vân, thuộc mặt mọi hạng người.', r: 1, mod: { 'Tâm cơ': 2 }, item: 'Sổ nợ ghi lời đồn', k: 'thành cổ', o: 'áo vải' },
      { n: 'Trẻ mồ côi miếu hoang', d: 'Sống nhờ đồ cúng, ngủ dưới chân tượng thần cụt đầu.', r: 1, mod: { 'Thân pháp': 2, 'Căn cốt': -1 }, item: 'Nửa miếng ngọc vỡ', k: 'làng quê', o: 'áo vải' },
      { n: 'Con thứ nhà buôn muối', d: 'Gia đình giàu có nhưng không ai nhớ sinh thần của ngươi.', r: 2, mod: { 'Tâm cơ': 2, 'Cơ duyên': 1 }, item: 'Túi bạc hai mươi lạng', k: 'phòng trong nhà', o: 'đạo bào' },
      { n: 'Đệ tử bị trục xuất', d: 'Từng ở Thanh Tiêu Tông ba năm, bị đuổi vì một tội không nhớ nổi.', r: 3, mod: { 'Ngộ tính': 3, 'Cơ duyên': -1 }, item: 'Lệnh bài gãy đôi', k: 'tông môn', o: 'đạo bào' },
      { n: 'Hậu duệ Tuần Sơn Vệ', d: 'Ba đời bắt người gọi tên núi, đến đời ngươi lại nghe được tiếng núi.', r: 3, mod: { 'Căn cốt': 3 }, item: 'Xích sắt khắc chú', k: 'thành cổ', o: 'giáp trụ' },
      { n: 'Hoàng tộc lưu vong', d: 'Kinh thành treo họa hình ngươi, thưởng nghìn vàng.', r: 4, mod: { 'Tâm cơ': 3, 'Ngộ tính': 2, 'Cơ duyên': -2 }, item: 'Ấn ngọc không dám dùng', k: 'cung điện', o: 'hoàng bào' },
      { n: 'Con của một ngọn núi', d: 'Người đốn củi nhặt được ngươi trong lòng khe đá, rốn buộc dây leo còn xanh.', r: 5, mod: { 'Căn cốt': 4, 'Ngộ tính': 3 }, item: 'Hòn đá ấm như tim đập', k: 'núi non', o: 'đạo bào' }],
    talents: [
      { n: 'Tay nghề vặt', d: 'Việc gì cũng biết một chút, không việc gì giỏi hẳn.', r: 1, mod: { 'Ngộ tính': 1, 'Thân pháp': 1 } }, { n: 'Dạ dày sắt', d: 'Ăn được thứ người khác không dám nhìn.', r: 1, mod: { 'Căn cốt': 2 } },
      { n: 'Qua mắt không quên', d: 'Nhớ mọi thứ đã thấy, kể cả điều muốn quên.', r: 2, mod: { 'Ngộ tính': 3 } }, { n: 'Bước chân mèo', d: 'Lá khô cũng không biết ngươi đi qua.', r: 2, mod: { 'Thân pháp': 3 } },
      { n: 'Tai nghe núi', d: 'Nghe được nhịp thở của núi trong vòng mười dặm.', r: 3, mod: { 'Ngộ tính': 3, 'Cơ duyên': 1 } }, { n: 'Ký ức hai lớp', d: 'Mất một ký ức, ngươi còn một bản sao mờ hơn.', r: 4, mod: { 'Ngộ tính': 3, 'Tâm cơ': 2 } },
      { n: 'Mệnh cách rỗng', d: 'Bói toán, truy tung, nguyền rủa đều trượt khỏi người ngươi.', r: 4, mod: { 'Cơ duyên': 4, 'Tâm cơ': 1 } }, { n: 'Người đặt tên', d: 'Vật không tên được ngươi gọi sẽ nhận tên ấy làm tên thật.', r: 5, mod: { 'Ngộ tính': 5, 'Cơ duyên': 2 } }],
    fates: [
      { n: 'Nợ một mạng', d: 'Có người đã hóa đá thay ngươi. Ngươi không biết đó là ai.', r: 2 }, { n: 'Giấc mơ lặp lại', d: 'Đêm nào cũng mơ thấy một cánh cửa giữa sa mạc.', r: 2 }, { n: 'Kẻ giống hệt', d: 'Một người mang khuôn mặt ngươi đang gây án khắp nơi.', r: 3 },
      { n: 'Ba năm còn lại', d: 'Thầy thuốc nói ngươi sống không quá ba năm.', r: 3 }, { n: 'Hôn ước với kẻ thù', d: 'Tờ hôn thư đã ký từ trước khi ngươi ra đời.', r: 2 }, { n: 'Bóng đi trước', d: 'Cái bóng của ngươi đôi khi bước trước ngươi nửa nhịp.', r: 4 }],
  },
};
