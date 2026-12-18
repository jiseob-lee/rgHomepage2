var appTyping = angular.module('rg.Typing', ['ngMaterial']);

appTyping.controller('TypingCtrl', ['$scope', '$log', '$http', '$compile', '$mdDialog', '$q', '$location', '$routeParams',
	
    function ($scope, $log, $http, $compile, $mdDialog, $q, $location, $routeParams) {

		var typing = this;
		
		typing.list = null;
		$scope.count = typing.count = 0;
		
		$scope.typing = [];
		typing.typing = [];
		typing.time = [];
		typing.typingTemporarySaving = [];
		typing.bibleName = "";
		typing.bibleChapters = 0;
		
		$scope.status = '  ';
		$scope.customFullscreen = false;
		
		typing.activeElementIndex = -1;
		
		typing.title = "";
		
		typing.abbreviationEng = "";
		
		var doingChapter = 1;

        typing.enterKeyInputed = false;
        
        
        var checked = false;
        var processed = false;
        
        $scope.myEnterKey = 0;
        
        
		var start = 0;
		var end = 0;
		var tmpArr = $location.path().split("/");
		if (tmpArr.length > 2) {
			var bibleIndex = Number(tmpArr[2].substring(3));
			//alert($location.path() + "\nbibleIndex : " + bibleIndex);
			if (bibleIndex < 40) {
				start = 27;
				end = 66;
			} else {
				start = 0;
				end = 27;
			}
		}
		
		/*
		$scope.$watch('typing', function(newVal, oldVal, scope) {

			if (newVal !== oldVal) {

				var id = $(document.activeElement).attr("id");
				
				if (id != null) {
					var index = Number(id.substring(id.indexOf("_") + 1));
					typing.activeElementIndex = index;
	        		typing.checkTyping(index);
	        		
	        		if ($("#typing_" + index).val() == "") {
	        			typing.typing[index] = 0;  // 모두 삭제이면 미입력으로 바꿈
	        		}
				}
        	}
        }, true);
		*/
		
		$scope.checkKeyUp = typing.checkKeyUp = function(e, index) {

			//console.log("checkKeyUp");
			
			var returnValue = null;

			var val = $("#typing_" + index).val();
			
			var keyCode = e.which ? e.which : e.keyCode;
			//console.log("which", e.which, "keyCode", e.keyCode, "key", event.key);
			//$log.debug("keyCode", keyCode);
			var functionalKey = false;
			switch (keyCode) {
			//case 32 : //spacebar
			case 9 : //tab
			case 13 : //enter
			case 36 : //home
			case 35 : //end
			case 38 : //up
			case 40 : //down
			case 37 : //left
			case 39 : //right
			case 46 : //delete
				//if (e.target.oldvalue != val) {
					//$log.debug("7", val);
					returnValue = val;
					typing.typing[index].length = val.length;
				//}
				functionalKey = true;
				break;
			case 8 : //backspace
				if (e.target.oldvalue != val) {
					if (isHan(val.substring(val.length - 1))) {
						//$log.debug("6", val);
						returnValue = val.substring(0, val.length - 1);
						typing.typing[index].length = val.length - 1;
					} else {
						//$log.debug("5", val);
						returnValue = val;
						typing.typing[index].length = val.length;
					}
				}
				functionalKey = true;
				break;
			default :
				typing.enterKeyInputed = false; 
				break;
			}
			
			let skipCheckTyping = false;
			
			if (!functionalKey) {
				if (typing.typing[index].length > val.length) {
					//$log.debug("4", val);
					returnValue = val;
					typing.typing[index].length = val.length;
				} else {
					//$log.debug(isHan(val.substring(val.length - 1)), val.substring(val.length - 1));
					if (isHan(val.substring(val.length - 1))) {
						//$log.debug("1", val.substring(0, val.length - 1));
						returnValue = val.substring(0, val.length - 1);
						
						if (typing.typing[index].length == val.length) {
							skipCheckTyping = true;
						} else {
							typing.typing[index].length = val.length;
						}
						//console.log("val.length - 1", val.length - 1);
					} else {
						//$log.debug("3", val);
						returnValue = val;
						typing.typing[index].length = val.length;
					}
				}
			}
			
			//console.log("keyCode", keyCode);
			
			if (keyCode == 13) {
				skipCheckTyping = false;
			}
			
			//console.log("skipCheckTyping", skipCheckTyping);
			
			//console.log("");
			//console.log("returnValue", returnValue);
			//console.log("returnValue.length", returnValue == null ? -1 : returnValue.length);
			
			if (returnValue != null) {
				typing.activeElementIndex = index;
				
				//console.log("skipCheckTyping", skipCheckTyping);
				//console.log("val", val);
				//console.log("val.length", val.length);
				
				if (!skipCheckTyping) {
					//console.log("checkTyping 1");
					if (keyCode == 13) {
						typing.checkTyping(index, null);
					} else {
	    				typing.checkTyping(index, returnValue);
					}
				//} else if (returnValue != null && returnValue.length == 0) {
				} //else if (val.length == 0) {
					//console.log("checkTyping 2");
					//typing.checkTyping(index, returnValue);
				//}
	    		
	    		//console.log("returnValue", returnValue);
	    		
	    		if ($("#typing_" + index).val() == "") {
	    			typing.typing[index].status = 0;  // 모두 삭제이면 미입력으로 바꿈
	    		}
			} else {
				typing.checkTyping(index, returnValue);
			}
		}
        

		$scope.checkTyping = typing.checkTyping = function(index, val, trim) {
			
			//console.log("checkTyping");
			
			//var deferred1 = $q.defer();

			var check = 0;
			
			typing.activeElementIndex = index;
			
			var wrong = false;
			
			// 색상 초기화
			index = Number(index);

			if (typing.lastColoredIndex === undefined) {
				// 최초 1회만 전체 초기화
				$("#sourceDiv span").css({ "background-color": "#303030", "color": "white" });
			
			} else if (typing.lastColoredIndex !== index) {
				$("#sourceDiv_" + typing.lastColoredIndex + " span")
					.css({ "background-color": "#303030", "color": "white" });
			}
			
			$("#sourceDiv_" + index + " span").css({ "background-color": "#053c4f", "color": "#e8e8e8" });
			
			typing.lastColoredIndex = index;
			
			////$("[id^=sourceSpan_" + index + "]").css("background-color", "#053c4f");
			//$("[id^=sourceSpan_]").css("background-color", "#303030");
			//$("[id^=sourceSpan_" + index + "]").css("background-color", "#053c4f");
			////$("[id^=sourceSpan_]").css("background-color", "#053c4f");
						
			//$("[id^=sourceSpan_]").css("color", "white");
			//$("[id^=sourceSpan_" + index + "_]").css("color", "#e8e8e8");
			
			var source = $("#sourceHidden_" + index).val();
			
			//var target = $("#typing_" + index).val();
			//console.log("val", val);
			//console.log("$(#typing_ + index).val()", $("#typing_" + index).val());
			
			var target = val == null ? $("#typing_" + index).val() : val;
			
			if (trim) {
				target = target.trim();
			}
			
			if (source.length < target.length) {
				wrong = true;
			}
			
			//$log.debug("source", source);
			//$log.debug("target", target);
			
			//console.log("source", source + ".");
			//console.log("target", target + ".");
			
			//alert("1");
			
			for (var i=0; i < source.length; i++) {
				
				if (i >= target.length) {
					
					//$("#sourceSpan_" + index + "_" + i).css("background-color", "#053c4f");
					
					break;
					
					//typing.typing[i].status = 0;
					//wrong = true;
					//console.log("i >= target.length");
				
				} else {
					if (source.charAt(i) != target.charAt(i)) {
						$("#sourceSpan_" + index + "_" + i).css("background-color", "#ff8080");
						//typing.typing[i].status = -1;
						wrong = true;
					} else if (source.charAt(i) == target.charAt(i)) {
						$("#sourceSpan_" + index + "_" + i).css("background-color", "#053c4f");
						//typing.typing[i].status = 1;
					} else {
						$("#sourceSpan_" + index + "_" + i).css("background-color", "#ff8080");
						//typing.typing[i].status = 0;
						wrong = true;
					}
				}
			}
			
			//console.log("wrong", wrong);
			
			//console.log("source", source.trim(), "target", target.trim());
			
			// if (wrong) {
			if (source.trim() == target.trim()) {
				typing.typing[index].status = 1;
				wrong = false;
			} else {
				typing.typing[index].status = -1;
				wrong = true;
			}
			
			//console.log("typing.typing[" + index + "].status", typing.typing[index].status);
			
			if (typeof target == "string" && target.length > 0) {
				
				//typing.typing[index].status = -1;
				
				if (typing.time[index].startTime == null) {
					typing.time[index].startTime = new Date();
				}
			}
			
			if (target == "") {

				$("[id^=sourceSpan_" + index + "_]").css("background-color", "#053c4f");
				
				typing.typing[index].status = 0;
				
				typing.time[index].startTime = null;
				typing.time[index].endTime = null;
				
				typing.typingTemporarySaving[index] = 0;
				
				wrong = true;
			}
			
			if (target.trim().length > source.length) {
				wrong = true;
			}
			
			if (target.trim().length === source.length) {
				
				if (wrong) {
					//typing.typing[index].status = -1;
				
				} else {
					//typing.typing[index].status = 1;
					
					if (typing.time[index].startTime != null && typing.time[index].endTime == null) {
						typing.time[index].endTime = new Date();
					}

					// 타이핑 내역 저장
					if (typing.typingTemporarySaving[index] == 0) {
						
						typing.typingTemporarySaving[index] = 1;
						
						var resultString = "";
						for (var i=0; i < typing.count; i++) {
							if (typing.typing[i].status == "1") {
								resultString += "1";
							} else {
								resultString += "0";
							}
						}
						
						var timeString = "";

						for (var i=0; i < typing.count; i++) {
							if (timeString.length > 0) {
								timeString += "|";
							}
							
							if (typing.time[i].startTime != null && typing.time[i].endTime != null 
									&& typing.time[i].startTime < typing.time[i].endTime) {
								timeString += typing.time[i].endTime - typing.time[i].startTime;

							} else if (typing.time[i].elapsedTime > 0) {
								timeString += typing.time[i].elapsedTime;

							} else {
								timeString += "0";
							}
						}
						
						var param = {
								userId : $("#loginId").val(),
								phrase : typing.abbreviationEng,
								chapter : $scope.bibleChapters,
								resultString : resultString,
								timeString : timeString
							};
						
						//console.log("resultString", resultString);
						
			            var req = {
			    			    method: 'POST',
			    			    url: '/rg/putTemporaryTypingStorage.do',
			    			    params: param
			            	};
			            
			            check = 1;
	
						
						$http(req).then(function successCallback(response) {
							//console.log("putTemporaryTypingStorage.do called.");
							//typing.typingTemporarySaving[index] = 1;
							
							//deferred1.resolve();
							
							//if (resultString.indexOf("0") == -1 && resultString.indexOf("-1") == -1) {
								typing.showMessage();
							//}
							
						}, function errorCallback(response) {
						
							//console.log("response", response);
							alert("에러가 발생하였습니다.");
							//deferred1.reject("ERROR");
							
							$http.get("/rg/getLoginUserInfo.do")
							.then(function(response) {
								if (response.data.loginId == null || response.data.loginId == "") {
									alert("세션이 종료되었습니다.");
									//location.href = "/login.do";
									location.href = "/";
									return;
								}
							});
						});
					
					}
				}
			}
			
			//if (check == 0) {
				//deferred1.resolve();
				//typing.showMessage();
			//}
			
			//deferred1.reject("ERROR");
			//return deferred1.promise;
			
		};
		
		typing.getContent = function(bibleName, bibleChapters, abbreviationKor, abbreviationEng) {
			
			typing.title = bibleName + " " + bibleChapters + "장";
			
			var param = {
					bibleName : bibleName,
					bibleChapters : bibleChapters,
					abbreviationKor : abbreviationKor,
					abbreviationEng : abbreviationEng
				};
			
            var req = {
    			    method: 'POST',
    			    url: '/rg/getTypingContent.do',
    			    params: param
            	};

			$http(req).then(function successCallback(response) {
        	
				//console.log('/rg/getTypingContent.do', response);
				
				$("#sourceDiv").empty();
				
				$scope.typing = [];
				
				$scope.count = typing.count = response.data.length;
				
				for (var i = 0; i < typing.count; i++) {
					
					$("#sourceDiv").append("<div class='typing1' id='sourceDiv_" + i + "'></div>");
					$("#sourceDiv").append('<input type="hidden" id="sourceHidden_' + i + '" value="' + response.data[i].replace(/"/g, "\"") + '" />');
					
					var input = angular.element('<input class="typing2" id="typing_' + i + '" ng-model="typing[' + i + ']" type="text" my-special-key my-enter="checkResult(' + i + ')" onfocus="this.oldvalue = this.value;" ng-blur="checkTypingBlur(' + i + ')" ng-click="checkTyping(' + i + ')" ng-trim="false" onpaste="return false;" ondrop="return false;" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" />');

					var compile = $compile(input)($scope);
					
					$("#sourceDiv").append(compile);
					
					$("#sourceDiv").append("<div style='line-height: 52%;'><br/><br/></div>");
			
					var str = response.data[i];

					for (var j = 0; j < str.length; j++) {
						var c = str.charAt(j);
						$("#sourceDiv_" + i).append("<span id='sourceSpan_" + i + "_" + j + "'>" + c + "</span>");
					}

					$('#typing_' + i).width( (Math.ceil(typing.getTextLength(str) * 10.7 * 1.1) + 48) + "px" );
					//$('#typing_' + i).attr('maxlength', str.length * 3);
					$('#typing_' + i).attr('maxlength', 250);
				}
				
				typing.setClear();
				
				
				typing.typing = new Array(typing.count);
				typing.typingLength = new Array(typing.count);
				typing.time = new Array(typing.count);
				typing.typingTemporarySaving = new Array(typing.count);
				
				for (var i = 0; i < typing.count; i++) {
					typing.typing[i] = { status : 0,  // 0 : 미입력, -1 : 틀림 있음, 1 : 틀림 없음.
										 length : 0 };  // 입력된 글자 수
					typing.time[i] = { startTime : null, endTime : null, elapsedTime : 0 };
					typing.typingTemporarySaving[i] = 0;  // 0 : 임시 저장 안함, 1: 임시 저장함
				}
				
				
				var top = document.getElementById( "typing_1" ).documentOffsetTop() - ( window.innerHeight / 2 );
				window.scrollTo( 138, top + 100);
				
				
				
				
				

				// 임시 저장 내역을 가져온다
				var param = {
						phrase : abbreviationEng,
						chapter : bibleChapters,
						userId : $("#loginId").val()
					};
				
	            var req = {
	    			    method: 'POST',
	    			    url: '/rg/getTemporaryTypingStorage.do',
	    			    params: param
	            	};

				$http(req).then(function successCallback(response) {
					
					//console.log("getTemporaryTypingStorage.do", response);
					
					if (response.data.resultString != null) {
						for (var i=0; i < typing.count; i++) {
							if (response.data.resultString.substr(i, 1) == "1") {
								$('#typing_' + i).val($('#sourceHidden_' + i).val());
								typing.typing[i].status = 1;
								typing.typingTemporarySaving[i] = 1;
							} else if (response.data.resultString.substr(i, 1) == "0") {
								//$('#typing_' + i).val($('#sourceHidden_' + i).val());
								$('#typing_' + i).val("");
								typing.typing[i].status = 0;
								typing.typingTemporarySaving[i] = 0;
							}
						}
						
						//alert(Array(typing.count + 1).join("1") + "\n" + response.data.resultString);
						
						if (Array(typing.count + 1).join("1") == response.data.resultString) {
							$("#preTyped").val("1");
						} else {
							$("#preTyped").val("0");
						}
					}

					if (response.data.timeString != null) {
						var timeArr = response.data.timeString.split("|");
						for (var i=0; i < typing.count; i++) {
							typing.time[i].elapsedTime = Number(timeArr[i]);
						}	
					}
					
					//console.log("typing.typing", typing.typing);
					//console.log("typing.typingTemporarySaving", typing.typingTemporarySaving);
					
				}, function errorCallback(response) {
					alert("에러가 발생하였습니다.");
				});
				
				
				
			}, function errorCallback(response) {
				alert("에러가 발생하였습니다.");
			});

		}


        $scope.checkTypingBlur = function(index) {
            //console.log("enterKeyInputed", typing.enterKeyInputed);
            
            if (!typing.enterKeyInputed) {
                typing.checkTyping(index, null, true);
            }
            typing.enterKeyInputed = false;
        }
        
		/**
		 * 한글포함 문자열 길이를 구한다
		 */
		typing.getTextLength = function (str) {
			var len = 0;
		    for (var i = 0; i < str.length; i++) {
		    	//if (escape(str.charAt(i)).length == 6) {
		        if (isHan(str.charAt(i))) {
		            //len += 2;
		        	len++;
		        }
		        len++;
		    }
		    return len;
		}

		$scope.bibleName = "";
		$scope.bibleChapters = 1;
		$scope.bibleChaptersList = null;
		
		typing.bibleList = function() {

			$http.get("/rg/getBibleList.do")
			.then(function(response) {
				
				$scope.list = typing.list = response.data.slice(start, end);
				//$log.debug(typing.list);
				
				if (typing.list == null || typing.list.length == 0) {
					return;
				}
				
				$scope.bibleName = typing.list[0].bibleName;
				$scope.bibleChaptersList = typing.makeBibleChaptersList(typing.list[0].bibleName, typing.list[0].bibleChapters);
				
				// 시작에서 들어온 경우
				if ($location.path().length >= "/typing/".length
						&& $location.path().substring(0, "/typing/".length) == "/typing/") {
					
					for (var i=0; i < typing.list.length; i++) {
						if (typing.list[i].abbreviationEng == $routeParams['bible']) {
							$scope.bibleName = typing.bibleName = typing.list[i].bibleName;
							typing.bibleChapters = typing.list[i].bibleChapters;
							break;
						}
					}
					
					//$log.debug("chapter", $routeParams['chapter']);
					
					if ($routeParams['chapter'] == null) {
						
						var param = {
								userId : $("#loginId").val(),
								phrase : $routeParams['bible'],
								bibleChapters : typing.bibleChapters
							};
						
			            var req = {
			    			    method: 'POST',
			    			    url: '/rg/getDoingChapter.do',
			    			    params: param
			            	};

						// 시작에서 들어온 경우
			            $http(req).then(function successCallback(response) {
			            	
			            	//$log.debug("doingChapter", response.data);
							
			            	doingChapter = response.data == null || response.data == "" ? 1 : response.data;
							$scope.bibleChapters = doingChapter;
							
							typing.bibleSelect();
							typing.startTyping();
							
						}, function errorCallback(response) {
							alert("에러가 발생하였습니다.1");
						});
		            
					} else {
						
						//$log.debug($scope.bibleChaptersList);
						//alert("2");
						doingChapter = Number($routeParams['chapter']);
						$scope.bibleChapters = Number($routeParams['chapter']);

						// 시작에서 들어온 경우
						typing.bibleSelect();
						typing.startTyping();
					}
				}

			});
			
		}
		
		typing.init = function() {

			typing.bibleList();
			
			var param = {
					pageNo : 1,
					loginId : $("#loginId").val()
				};
			
            var req = {
    			    method: 'POST',
    			    url: '/rg/getTypingRecord.do',
    			    params: param
            	};

			$http(req).then(function successCallback(response) {
				
				if (response.data.totalCount < 7) {
					$("#typingMessage").html(" &nbsp; &nbsp; 한 행을 타이핑하시고 엔터나 스페이스를 누르시면 되겠습니다.");
				}
				
			}, function errorCallback(response) {
				alert("에러가 발생하였습니다.2");
			});
			
		}
		
		typing.init();
		
		typing.makeBibleChaptersList = function(phrase, articleCount, bibleChapter) {
			
			var deferred = $q.defer();
			
			var param = {
					phrase : phrase,
					loginId : $("#loginId").val()
				};
			
            var req = {
    			    method: 'POST',
    			    url: '/rg/getRecordCountList.do',
    			    params: param
            	};

			$http(req).then(function successCallback(response) {
				
				var chapterList = new Array();
				
				for (var i=1; i <= articleCount; i++) {
					var cnt = typeof response.data[phrase + " " + i + "장"] == "undefined" ? 0 : response.data[phrase + " " + i + "장"];
					chapterList.push({ index : i, 
						count : cnt, 
						string : i + "장" + (cnt > 0 ? " (" + addCommas(cnt) + ")" : "")
					});
				}
				
				deferred.resolve(chapterList);
				
				//$scope.bibleChapters = bibleChapter == null ? 1 : bibleChapter;

				// 시작에서 들어온 경우
				if ($location.path().length >= "/typing/".length
						&& $location.path().substring(0, "/typing/".length) == "/typing/") {
					$scope.bibleChapters = doingChapter;
				} else {
					$scope.bibleChapters = bibleChapter == null ? 1 : bibleChapter;
				}
				
			}, function errorCallback(response) {
				alert("에러가 발생하였습니다.");
			});
			
			return deferred.promise;
			
		}

		$scope.bibleSelect = function() {
			$scope.bibleChapters = doingChapter = 1;
			for (var i=0; i < typing.list.length; i++) {
				if (typing.list[i].bibleName == $scope.bibleName) {
					$scope.bibleChaptersList = typing.makeBibleChaptersList(typing.list[i].bibleName, typing.list[i].bibleChapters);
					break;
				}
			}
		}

		typing.bibleSelect = function() {
			for (var i=0; i < typing.list.length; i++) {
				if (typing.list[i].bibleName == $scope.bibleName) {
					$scope.bibleChaptersList = typing.makeBibleChaptersList(typing.list[i].bibleName, typing.list[i].bibleChapters, $scope.bibleChapters);
					break;
				}
			}
		}
		
		$scope.startTyping = function() {
			for (var i=0; i < typing.list.length; i++) {
				if (typing.list[i].bibleName == $scope.bibleName) {
					location.href = "#/typing/" + typing.list[i].abbreviationEng + "/" + $scope.bibleChapters;
					break;
				}
			}
		}
		
		typing.startTyping = function() {
			var abbreviation_kor = "";
			var abbreviation_eng = "";
			for (var i=0; i < typing.list.length; i++) {
				if ($scope.bibleName == typing.list[i].bibleName) {
					abbreviationKor = typing.list[i].abbreviationKor;
					typing.abbreviationEng = abbreviationEng = typing.list[i].abbreviationEng;
					break;
				}
			}
			
			typing.getContent($scope.bibleName, $scope.bibleChapters, abbreviationKor, abbreviationEng);
		}

		$scope.deleteTyping = function() {
			//alert("deleteTyping");
			//$("input.typing2").each(function (index, item) {
				//$(this).val("");
			//});
			//var typing = $scope.typing;
			//console.log($("input.typing2").length);
			//console.log(typing.length);
			//console.log($scope.typing[1].length);
			
			//console.log("typing.typing", typing.typing);
			//console.log("$scope.typing", $scope.typing);
			
			for (var i=0; i < typing.typing.length; i++) {
				//if (response.data.resultString.substr(i, 1) == "1") {
					$('#typing_' + i).val("");
					typing.typing[i].status = 0;
					//typing.typing[i].status = 1; 
					typing.typingTemporarySaving[i] = 0;
				//}
			}
			
			//for (var i=0; i < $scope.typing.length; i++) {
				//console.log($scope.typing[i]);
			//}
			
			var param = {
					loginId : $("#loginId").val(),
					phrase : typing.abbreviationEng,
					chapter : $scope.bibleChapters,
					typingLength : typing.typing.length
				};
			
            var req = {
    			    method: 'POST',
    			    url: '/rg/deleteTyping.do',
    			    params: param
            	};

			$http(req).then(function successCallback(response) {
				//console.log("deleteTyping", response, $scope.typing, typing.typing);
				$("#preTyped").val(response.data);
				location.reload();
			}, function errorCallback(response) {
				alert("에러가 발생하였습니다.");
			});
		}
		
		$scope.checkResult = function(index, ev) {  // for enter, tab

			//alert("myEnterKey : " + $scope.myEnterKey);
			//alert("processed : " + processed + "\nchecked : " + checked);
			
			//console.log("checkResult");
			
			if (checked) {
				return;
			}
			
			checked = true;
			
			//alert("checkResult");
			
			//alert("preTyped val : " + $("#preTyped").val());
			//return;
			
			if ($("#preTyped").val() == "1") {
				alert("맨 위쪽에서 오른쪽 끝에 있는\n'연습 내역 삭제' 버튼을 클릭하여\n연습 내역을 삭제해주시기 바랍니다.");
				checked = false;
				return;
			}
			
            typing.enterKeyInputed = true;
			typing.activeElementIndex = index;
			
			// 2026.12.02 ChatGPT 조언
			//typing.checkTyping(index, null, true);
			
			if ($scope.myEnterKey == 32) {  // 32 : spacabar

				var source = $("#sourceHidden_" + index).val();
				var target = $("#typing_" + index).val();
				
				if (source.length <= target.length) {
				
					//var promise1 = typing.checkTyping(index, null, true);
					//promise1.then(function(){
						
						checked = false;
						
						//alert("3");
						//typing.showMessage();
						//setTimeout(() => {
							//console.log("typing.showMessage()");
							//typing.showMessage();
						//}, 1000);
						
						
						
						
						// Appending dialog to document.body to cover sidenav in docs app
						// Modal dialogs should fully cover application
						// to prevent interaction outside of dialog
						var message = "";
						var result = 0;
						var firstWrong = -1;
						
						//console.log("typing.typing 12345", typing.typing);
						
						for (var i = 0; i < typing.count; i++) {
							if (typing.typing[i].status == -1) {
								if (message == "") {
									message += "" + (i + 1);
								} else {
									message += ", " + (i + 1);
								}
							}
							if (firstWrong == -1 && typing.typing[i].status != 1) {
								firstWrong = i;
							}
							result += typing.typing[i].status;
							//console.log("typing.typing[" +i + "].status", typing.typing[i].status);
						}
						
						//console.log("result", result, "typing.typing.length", typing.typing.length);
						
						//console.log("processed", processed);
						
						//alert("typing.typing 12345 : " + typing.typing + "\nresult : " + result + "\ntyping.typing.length : " + typing.typing.length);
						
						if (result != typing.typing.length) {  // 모두 완료하고 결과를 보여준다.
						
							//console.log("message", message);
							
							if (message.length > 0) {
								
								message += " 번째 항목이 맞지 않습니다.";
				
								$mdDialog.show(
									$mdDialog.alert()
										.parent(angular.element(document.querySelector('#sourceDiv')))
										.clickOutsideToClose(true)
										.title('안맞는 부분이 있습니다.')
										.textContent(message)
										.ariaLabel('알림창')
										.ok('확인')
										.targetEvent(ev)
								).finally(function() {
									if (typing.typing[typing.activeElementIndex].status == -1) {
										$("#typing_" + typing.activeElementIndex).focus();
									} else {
										$("#typing_" + firstWrong).focus();
			
										var top = document.getElementById( "typing_" + firstWrong ).documentOffsetTop() - ( window.innerHeight / 2 );
										window.scrollTo( 138, top + 100);
									}
								});
								
							} else {  // 다음 타이핑으로 이동
								if (typing.time[typing.activeElementIndex].startTime != null 
										&& typing.time[typing.activeElementIndex].endTime == null) {
									typing.time[typing.activeElementIndex].endTime = new Date();
								}
								
								for (var i = 0; i < typing.count; i++) {
									
									if (typing.typing[i].status != 1) {
										
										$("#typing_" + i).focus();
										
										var top = document.getElementById( "typing_" + i ).documentOffsetTop() - ( window.innerHeight / 2 );
										window.scrollTo( 138, top + 100);
										
										break;
									}
								}
								
							}
						}
									
									
						
						
						
						/*
						for (var i = 0; i < typing.count; i++) {
							
							if (typing.typing[i].status != 1) {
								
								$("#typing_" + i).focus();
								
								var top = document.getElementById( "typing_" + i ).documentOffsetTop() - ( window.innerHeight / 2 );
								window.scrollTo( 138, top + 100);
								
								break;
							}
						}
						*/

					//});
				} else {
					checked = false;
				}
				
			} else if ($scope.myEnterKey == 13 || $scope.myEnterKey == 9) {  // 13 : enter, 9 : tab

				//var promise1 = typing.checkTyping(index, null, true);
				//promise1.then(function(){
					
					checked = false;
					
					//alert("4");
					//typing.showMessage();
					//setTimeout(() => {
						//console.log("typing.showMessage()");
						//typing.showMessage();
					//}, 1000);



					// Appending dialog to document.body to cover sidenav in docs app
					// Modal dialogs should fully cover application
					// to prevent interaction outside of dialog
					var message = "";
					var result = 0;
					var firstWrong = -1;
					
					//console.log("typing.typing 12345", typing.typing);
					
					for (var i = 0; i < typing.count; i++) {
						//if (i < 3) {
							//console.log("status", typing.typing[i].status);
						//}
						if (typing.typing[i].status == -1) {
							if (message == "") {
								message += "" + (i + 1);
							} else {
								message += ", " + (i + 1);
							}
						}
						if (firstWrong == -1 && typing.typing[i].status != 1) {
							firstWrong = i;
						}
						result += typing.typing[i].status;
						//console.log("typing.typing[" +i + "].status", typing.typing[i].status);
					}
					
					//console.log("result", result, "typing.typing.length", typing.typing.length);
					
					//console.log("processed", processed);
					
					//alert("typing.typing 12345 : " + typing.typing + "\nresult : " + result + "\ntyping.typing.length : " + typing.typing.length);
					
					//console.log("message", message);

					if (result != typing.typing.length) {  // 모두 완료하고 결과를 보여준다.
					
						//console.log("message", message);
												
						if (message.length > 0) {
							
							message += " 번째 항목이 맞지 않습니다.";
			
							$mdDialog.show(
								$mdDialog.alert()
									.parent(angular.element(document.querySelector('#sourceDiv')))
									.clickOutsideToClose(true)
									.title('안맞는 부분이 있습니다.')
									.textContent(message)
									.ariaLabel('알림창')
									.ok('확인')
									.targetEvent(ev)
							).finally(function() {
								if (typing.typing[typing.activeElementIndex].status == -1) {
									$("#typing_" + typing.activeElementIndex).focus();
								} else {
									$("#typing_" + firstWrong).focus();
		
									var top = document.getElementById( "typing_" + firstWrong ).documentOffsetTop() - ( window.innerHeight / 2 );
									window.scrollTo( 138, top + 100);
								}
							});
							
						} else {  // 다음 타이핑으로 이동
							if (typing.time[typing.activeElementIndex].startTime != null 
									&& typing.time[typing.activeElementIndex].endTime == null) {
								typing.time[typing.activeElementIndex].endTime = new Date();
							}
							
							for (var i = 0; i < typing.count; i++) {
								
								if (typing.typing[i].status != 1) {
									
									$("#typing_" + i).focus();
									
									var top = document.getElementById( "typing_" + i ).documentOffsetTop() - ( window.innerHeight / 2 );
									window.scrollTo( 138, top + 100);
									
									break;
								}
							}
							
						}
					}
								








					/*					
					for (var i = 0; i < typing.count; i++) {
						
						if (typing.typing[i].status != 1) {
							
							$("#typing_" + i).focus();
							
							var top = document.getElementById( "typing_" + i ).documentOffsetTop() - ( window.innerHeight / 2 );
							window.scrollTo( 138, top + 100);
							
							break;
						}
					}
					*/

				//});
			} 
			
			//출처: https://deafjwhong.tistory.com/27 [데프홍's Story]
		}

		
		/*
		$scope.checkResult2 = function(index) {  // for space bar
			
			//alert("processed : " + processed + "\nchecked : " + checked);
			
			if (checked) {
				return;
			}
			
			checked = true;
			
			//alert("checkResult2");
			
			//alert("preTyped val : " + $("#preTyped").val());
			//return;
			
			if ($("#preTyped").val() == "1") {
				alert("맨 위쪽에서 오른쪽 끝에 있는\n'연습 내역 삭제' 버튼을 클릭하여\n연습 내역을 삭제해주시기 바랍니다.");
				return;
			}
			
            typing.enterKeyInputed = true;
			typing.activeElementIndex = index;

			var source = $("#sourceHidden_" + index).val();
			var target = $("#typing_" + index).val();
			
			if (source.length <= target.length) {
			
				var promise1 = typing.checkTyping(index, null, true);
				promise1.then(function(){
					
					checked = false;
					
					//alert("5");
					//typing.showMessage();
					//setTimeout(() => {
						//console.log("typing.showMessage()");
						//typing.showMessage();
					//}, 1000);
				});
			} else {
				checked = false;
			}
			//출처: https://deafjwhong.tistory.com/27 [데프홍's Story]
		}
		*/
		
		

		typing.showMessage = function(ev) {
			
			
			//alert("1");

			// Appending dialog to document.body to cover sidenav in docs app
			// Modal dialogs should fully cover application
			// to prevent interaction outside of dialog
			var message = "";
			var result = 0;
			var firstWrong = -1;
			
			//console.log("typing.typing 12345", typing.typing);
			
			for (var i = 0; i < typing.count; i++) {
				if (typing.typing[i].status == -1) {
					if (message == "") {
						message += "" + (i + 1);
					} else {
						message += ", " + (i + 1);
					}
				}
				if (firstWrong == -1 && typing.typing[i].status != 1) {
					firstWrong = i;
				}
				result += typing.typing[i].status;
				//console.log("typing.typing[" +i + "].status", typing.typing[i].status);
			}
			
			//console.log("result", result, "typing.typing.length", typing.typing.length);
			
			//console.log("processed", processed);
			
			//alert("typing.typing 12345 : " + typing.typing + "\nresult : " + result + "\ntyping.typing.length : " + typing.typing.length);
			
			if (result == typing.typing.length) {  // 모두 완료하고 결과를 보여준다.

				if (processed) {
					return;
				}
				
				//console.log("after processes if.");
				
				processed = true;
				
				var diff = 0;
				
				for (var i=0; i < typing.count; i++) {
					if (typing.time[i].startTime != null && typing.time[i].endTime != null 
							&& typing.time[i].startTime < typing.time[i].endTime) {
						diff += typing.time[i].endTime - typing.time[i].startTime;
					} else if (typing.time[i].elapsedTime > 0) {
						diff += typing.time[i].elapsedTime;
					}
				}

				var msec = diff;
				var hh = Math.floor(msec / 1000 / 60 / 60);
				msec -= hh * 1000 * 60 * 60;
				var mm = Math.floor(msec / 1000 / 60);
				msec -= mm * 1000 * 60;
				var ss = Math.round(msec / 1000);
				msec -= ss * 1000;
				
				var charCount = 0;
				$("[id^=sourceHidden_]").each(function( index ) {
					charCount += $( this ).val().length;
				});
				
				var param = {
						title : typing.title,
						charCount : charCount,
						timeElapsed : Math.ceil(diff / 1000),
						average : Math.round(charCount / (hh * 60 + mm + ss / 60)),
						loginId : $("#loginId").val(),
						phrase : typing.abbreviationEng,
						chapter : $scope.bibleChapters,
						typingLength : typing.typing.length
					};
				
	            var req = {
	    			    method: 'POST',
	    			    url: '/rg/putTypingRecord.do',
	    			    params: param
	            	};

	            //alert("2");

				$http(req).then(function successCallback(response) {
					
					//console.log("putTypingRecord", response);
					
					if (response.data != null && response.data.preTyped == "1") {
						alert("맨 위쪽에서 오른쪽 끝에 있는\n'연습 내역 삭제' 버튼을 클릭하여\n연습 내역을 삭제해주시기 바랍니다.");
					
					} else if (response.data != null && response.data.resultString.indexOf("0") > -1) {
						
						firstWrong = -1;
						
						var wrongs = "";
						
						for (var i=0; i < response.data.resultString.length; i++) {
							if (response.data.resultString.substr(i, 1) == "0") {
								if (firstWrong == -1) {
									firstWrong = i;
								}
								
								if (wrongs.length > 0) {
									wrongs += ", ";
								}
								
								wrongs += (i + 1) + "";
								
								typing.typingTemporarySaving[i] = 0;
								typing.typing[i].status = "0";
							}
						}

						var message1 = wrongs + " 번째 항목을 확인해주시기 바랍니다.";
		
						$mdDialog.show(
							$mdDialog.alert()
								.parent(angular.element(document.querySelector('#sourceDiv')))
								.clickOutsideToClose(true)
								.title('확인 바랍니다.')
								.textContent(message1)
								.ariaLabel('알림창')
								.ok('확인')
								.targetEvent(ev)
						).finally(function() {
							//if (typing.typing[typing.activeElementIndex].status == -1) {
								//$("#typing_" + typing.activeElementIndex).focus();
							//} else {
								$("#typing_" + firstWrong).focus();
								
								setTimeout(function(){ 
									//$("#typing_" + firstWrong).selectionStart = $("#typing_" + firstWrong).selectionEnd = 10000;
									$("#typing_" + firstWrong)[0].setSelectionRange(10000, 10000); 
								}, 0);
								
								var top = document.getElementById( "typing_" + firstWrong ).documentOffsetTop() - ( window.innerHeight / 2 );
								window.scrollTo( 138, top + 100);
							//}
						});
					
					} else {
						
						if (typing.time[typing.activeElementIndex].startTime != null 
								&& typing.time[typing.activeElementIndex].endTime == null) {
							typing.time[typing.activeElementIndex].endTime = new Date();
						}
						
						var timeMessage = "시간 : " + (hh > 0 ? hh + "시간" : "") + " " + (mm > 0 ? mm + "분" : "") + " " + (ss > 0 ? ss + "초" : "");
						
						var charMessage = "글자수 : ";
						//var charCount = 0;
						//$("[id^=sourceHidden_]").each(function( index ) {
							//charCount += $( this ).val().length;
						//});
						charMessage += addCommas(charCount) + "자";
						
						var averageMessage = Math.round(charCount / (hh * 60 + mm + ss / 60));
						var averageMessage = "평균 : 분당 " + addCommas(averageMessage) + "타";
						
						var title = "제목 : " + typing.title;
						
						$("#sourceDiv").empty();
						$("#sourceDiv").append("<div>" + title + "</div>");
						$("#sourceDiv").append("<div>" + charMessage + "</div>");
						$("#sourceDiv").append("<div>" + timeMessage + "</div>");
						$("#sourceDiv").append("<div>" + averageMessage + "</div>");
						
						window.scrollTo( 0, 0 );
						
						
						$http.get("/rg/getBibleList.do")
						.then(function(response) {
							$scope.list = typing.list = response.data;
							typing.bibleSelect();
						});
					}
					
				}, function errorCallback(response) {
					alert("에러가 발생하였습니다.");
				});
				
				
			} else {
			
				//console.log("message", message);
				
				if (message.length > 0) {
					
					message += " 번째 항목이 맞지 않습니다.";
	
					$mdDialog.show(
						$mdDialog.alert()
							.parent(angular.element(document.querySelector('#sourceDiv')))
							.clickOutsideToClose(true)
							.title('안맞는 부분이 있습니다.')
							.textContent(message)
							.ariaLabel('알림창')
							.ok('확인')
							.targetEvent(ev)
					).finally(function() {
						if (typing.typing[typing.activeElementIndex].status == -1) {
							$("#typing_" + typing.activeElementIndex).focus();
						} else {
							$("#typing_" + firstWrong).focus();

							var top = document.getElementById( "typing_" + firstWrong ).documentOffsetTop() - ( window.innerHeight / 2 );
							window.scrollTo( 138, top + 100);
						}
					});
					
				} else {  // 다음 타이핑으로 이동
					if (typing.time[typing.activeElementIndex].startTime != null 
							&& typing.time[typing.activeElementIndex].endTime == null) {
						typing.time[typing.activeElementIndex].endTime = new Date();
					}
					
					for (var i = 0; i < typing.count; i++) {
						
						if (typing.typing[i].status != 1) {
							
							$("#typing_" + i).focus();
							
							var top = document.getElementById( "typing_" + i ).documentOffsetTop() - ( window.innerHeight / 2 );
							window.scrollTo( 138, top + 100);
							
							break;
						}
					}
					
				}
			}
		};
		
		Element.prototype.documentOffsetTop = function () {
		    return this.offsetTop + ( this.offsetParent ? this.offsetParent.documentOffsetTop() : 0 );
		};
		
		function addCommas(nStr) {
		    nStr += '';
		    x = nStr.split('.');
		    x1 = x[0];
		    x2 = x.length > 1 ? '.' + x[1] : '';
		    var rgx = /(\d+)(\d{3})/;
		    while (rgx.test(x1)) {
		        x1 = x1.replace(rgx, '$1' + ',' + '$2');
		    }
		    return x1 + x2;
		}
		
		$scope.showPrerenderedDialog = function(ev) {
			$mdDialog.show({
				contentElement: '#myDialog',
				parent: angular.element(document.body),
				targetEvent: ev,
				clickOutsideToClose: true
			});
		};

		typing.setClear = function () {
			$("[id^=typing_]").bind("mouseup", function(e) {
				var $input = $(this),
				oldValue = $input.val();
				
				if (oldValue == "") return;
				
				setTimeout(function(){
					var newValue = $input.val();
					if (newValue == "") {
						var id = $(document.activeElement).attr("id");
						var index = Number(id.substring(id.indexOf("_") + 1));
						
						$scope.typing[index] = "";
						$scope.$apply();
					}
				}, 1);
			});
		}
		
		typing.getTypingRecord = function(pageNo) {

			$scope.pageNo = pageNo;
			
			var param = {
					pageNo : pageNo,
					loginId : $("#loginId").val()
				};
			
            var req = {
    			    method: 'POST',
    			    url: '/rg/getTypingRecord.do',
    			    params: param
            	};

			$http(req).then(function successCallback(response) {
				
				$scope.totalCount = response.data.totalCount;
				$scope.list2 = response.data.list;
					
				$scope.pageNo = response.data.pageNo;
				$scope.listLimit = response.data.listLimit;  // 한 페이지 게시글 수
				
				$scope.pageLinkCount = 10; // 페이지 이동 링크 개수
				
				$scope.pageEnd = Math.ceil($scope.totalCount / $scope.listLimit);  // 마지막 페이지 번호
				
				$scope.linkStart = Math.floor(($scope.pageNo - 1) / $scope.pageLinkCount) * $scope.pageLinkCount + 1;
				$scope.linkEnd = ($scope.pageEnd - $scope.linkStart > $scope.pageLinkCount) 
									? $scope.linkStart + $scope.pageLinkCount : $scope.pageEnd;
				
			}, function errorCallback(response) {
				alert("에러가 발생하였습니다.");
			});
		}
		
		if ($location.path() == "/typingRecord") {
			
			typing.getTypingRecord(1);
		
		} else if ($location.path().length >= "/typingRecord/".length 
				&& $location.path().substring(0, "/typingRecord/".length) == "/typingRecord/") {
			
			typing.getTypingRecord(Number($routeParams['pageNo']));

		}

    }
]);

function isHan(char) {
	if (escape(char).length == 6) {
		return true;
	} else {
		return false;
	}
}

/*
appTyping.directive('myEnter', function () {
    return function (scope, element, attrs) {
        element.bind("keyup", function (event) {
        	
        	scope.myEnterKey = event.which;
        	
            if (event.which === 13 || event.which === 9 || event.which === 32) {  // enter, tab, space bar
            	//alert(event.which);
                scope.$applyAsync(function () {
                    scope.$eval(attrs.myEnter);
                });
                //if (event.which !== 32) {
                	//event.preventDefault();
                //}
            } //else if (event.which === 32) {  // space bar
            	//alert(event.which);
                //scope.$apply(function () {
                    //scope.$eval(attrs.myEnter2);
                //});
                //event.preventDefault();
            //}
        });
    };
});
*/

/*
appTyping.directive('mySpecialKey', function () {
	return {
		restrict: 'A',
		link: function(scope, element, attrs) {
			element.on('keydown keyup', function(event) {
			//element.on('input', function(event) {
				
				// Tab 은 기본적으로 keydown 에서 처리하는 것이 안전함
				if (event.type === 'keydown') {
					
					element.oldvalue = element.value;
					
					if (event.key === 'Tab' || event.keyCode === 9) {
						
						scope.myEnterKey = 9;
						
						scope.$applyAsync(function() {
							scope.$eval(attrs.myEnter, { $event: event });
						});
					}
				}
				
				// Enter 와 Space 는 keyup 에서 처리
				if (event.type === 'keyup') {

					//console.log("element.id", element.attr('id'));					
					//console.log("elelment.dataset.i", element.dataset.i);
					
					var dataI = element.attr('id').substring(7);
					
					//console.log("dataI", dataI);
					
					scope.checkKeyUp(event, dataI); 

					if (event.key === 'Enter' || event.keyCode === 13) {
						
						scope.myEnterKey = 13;
						
						scope.$applyAsync(function() {
							scope.$eval(attrs.myEnter, { $event: event });
						});

					} else if (event.key === ' ' || event.key === 'Spacebar' || event.keyCode === 32) {
						
						scope.myEnterKey = 32;
						
						scope.$applyAsync(function() {
							scope.$eval(attrs.myEnter, { $event: event });
						});
					}
				}
			})
		}
	}
});
*/



/*
appTyping.directive('mySpecialKey', function () {
    return {
        restrict: 'A',
        link: function(scope, element, attrs) {
            
            // 1. input 이벤트: 실제 값이 변경될 때마다 검증 로직 실행
            element.on('input', function(event) {
                var dataI = element.attr('id').substring(7);
                // 입력이 발생할 때마다 실시간으로 checkKeyUp 로직 수행
                scope.checkKeyUp(event, dataI);
            });

            // 2. keydown 이벤트: Enter, Tab, Space 등 제어키 처리에만 집중
            element.on('keydown', function(event) {
                element.oldvalue = element.value;
                
                var keyCode = event.keyCode || event.which;

                // Tab 처리
                if (keyCode === 9) {
                    event.preventDefault(); // 기본 탭 이동 방지
                    scope.myEnterKey = 9;
                    scope.$applyAsync(function() {
                        scope.$eval(attrs.myEnter, { $event: event });
                    });
                }

                // Enter 처리
                if (keyCode === 13) {
                    scope.myEnterKey = 13;
                    scope.$applyAsync(function() {
                        scope.$eval(attrs.myEnter, { $event: event });
                    });
                }

                // Space 처리
                if (keyCode === 32) {
                    scope.myEnterKey = 32;
                    scope.$applyAsync(function() {
                        scope.$eval(attrs.myEnter, { $event: event });
                    });
                }
            });
        }
    }
});
*/

var lastValue = null; 

appTyping.directive('mySpecialKey', function () {
	return {
		restrict: 'A',
		link: function (scope, element, attrs) {
			var el = element[0];
			var before = null;   // keydown 시점 상태

			//console.log("event.keyCode", event.keyCode, "event.key", event.key);
			

			element.on('keydown', function (event) {

				if (event.isComposing || event.keyCode === 229) {
					//console.log("isComposing....");
					return;
				}

				lastValue = null;   // 새 키를 누르면 초기화
				
				before = { value: el.value, start: el.selectionStart, end: el.selectionEnd };

				if (event.key === 'Tab' || event.keyCode === 9) {
					scope.myEnterKey = 9;
					scope.$applyAsync(function () {
						scope.$eval(attrs.myEnter, { $event: event });
					});
				}
			});

			element.on('keyup', function (event) {
				
				if (event.isComposing || event.keyCode === 229) {
					//console.log("isComposing....");
					return;
				}
				
				var isSpace = (event.key === ' ' || event.key === 'Spacebar' || event.keyCode === 32);
				
				// ★ 캐럿 보정: 공백은 들어갔는데 캐럿이 제자리인 경우
				if (isSpace && before && before.start === before.end) {
					var pos = el.selectionStart;
					if (el.value.length > before.value.length
							&& pos === el.selectionEnd
							&& pos === before.start
							&& el.value.charAt(pos) === ' ') {
						el.setSelectionRange(pos + 1, pos + 1);
						console.log('caret fixed', el.id, pos);  // 재현 확인용
					}
				}

				var dataI = el.id.substring(7);
				if (el.value !== lastValue) {
				    lastValue = el.value;
				    scope.checkKeyUp(event, dataI);
				}

				if (event.key === 'Enter' || event.keyCode === 13) {
					scope.myEnterKey = 13;
					scope.$applyAsync(function () {
						scope.$eval(attrs.myEnter, { $event: event });
					});
				} else if (isSpace) {
					scope.myEnterKey = 32;
					scope.$applyAsync(function () {
						scope.$eval(attrs.myEnter, { $event: event });
					});
				}
			});
		}
	};
});