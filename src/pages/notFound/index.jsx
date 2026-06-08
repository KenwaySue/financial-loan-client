import React from 'react';
import './index.scss';

import img404 from '@/assets/404_images/404.png';
import img404Cloud from '@/assets/404_images/404_cloud.png';


export default function NotFound() {
	return (
		<div className="wscn-http404-container">
			<div className="wscn-http404">
				<div className="pic-404">
					<img
						className="pic-404__parent"
						src={img404}
						alt="404"
					></img>
					<img
						className="pic-404__child left"
						src={img404Cloud}
						alt="404"
					></img>
					<img
						className="pic-404__child mid"
						src={img404Cloud}
						alt="404"
					></img>
					<img
						className="pic-404__child right"
						src={img404Cloud}
						alt="404"
					></img>
				</div>
				<div className="bullshit">
					<div className="bullshit__oops">OOPS!</div>
					<div className="bullshit__info">
						版权所有
						<a className="link-type" href="https://wallstreetcn.com" target="_blank">
							华尔街见闻
						</a>
					</div>
					<div className="bullshit__headline">网管说这个页面你不能进......</div>
					<div className="bullshit__info">
						请检查您输入的网址是否正确，请点击以下按钮返回主页或者发送错误报告
					</div>
					<a href="/" className="bullshit__return-home">
						返回首页
					</a>
				</div>
			</div>
		</div>
	);
}
