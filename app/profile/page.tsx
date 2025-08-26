import UserInfoServer from '@/components/user-info-server';

export default function UserProfilePage() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">用户信息</h1>
          
          <div className="bg-white rounded-lg shadow-md p-6">
            <UserInfoServer />
          </div>

          <div className="mt-8 p-4 bg-blue-50 rounded-lg">
            <h3 className="font-semibold text-blue-900 mb-2">说明:</h3>
            <ul className="list-disc list-inside space-y-1 text-blue-800 text-sm">
              <li>服务器端用户信息在页面渲染时获取</li>
              <li>客户端用户信息在浏览器中通过 JavaScript 获取</li>
              <li>如果两端显示不一致，说明 Session 配置有问题</li>
              <li>用户ID是保存记录到数据库的关键字段</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}